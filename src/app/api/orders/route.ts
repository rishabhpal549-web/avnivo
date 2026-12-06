import { NextRequest, NextResponse } from "next/server";
import { evaluateCouponDiscount } from "@/lib/coupons";
import { isProductEmiEligible, calculateEmiPlan } from "@/lib/emi";

export const dynamic = "force-dynamic";

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL || "https://ibrzfiwskfhlkfdjbyfv.supabase.co";
const SUPABASE_KEY =
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImlicnpmaXdza2ZobGtmZGpieWZ2Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTUyNjY1NjcsImV4cCI6MjExMDg0MjU2N30.XQALfrWAZbazKNZJpbxXAYr9DBr7IUURKE45jjsfF3o";

function getHeaders() {
  return {
    apikey: SUPABASE_KEY,
    Authorization: `Bearer ${SUPABASE_KEY}`,
    "Content-Type": "application/json",
    Prefer: "return=representation",
  };
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      productId,
      quantity = 1,
      selectedSize,
      selectedColor,
      couponCode,
      customerName,
      customerPhone,
      customerEmail,
      customerAddress,
      city,
      state,
      pincode,
      paymentMethod = "COD",
      emiTenureMonths,
      notes,
    } = body;

    // Validation
    if (!productId) {
      return NextResponse.json({ error: "Product ID is required" }, { status: 400 });
    }
    if (!customerName || !customerName.trim()) {
      return NextResponse.json({ error: "Customer name is required" }, { status: 400 });
    }
    if (!customerPhone || customerPhone.trim().length < 10) {
      return NextResponse.json({ error: "A valid 10-digit mobile number is required" }, { status: 400 });
    }
    if (!customerAddress || !customerAddress.trim()) {
      return NextResponse.json({ error: "Delivery address is required" }, { status: 400 });
    }
    if (!pincode || pincode.trim().length < 6) {
      return NextResponse.json({ error: "A valid 6-digit delivery pincode is required" }, { status: 400 });
    }

    const qty = Math.max(1, parseInt(quantity, 10) || 1);
    const normalizedPm = ["UPI", "CARD", "EMI"].includes(String(paymentMethod).toUpperCase())
      ? String(paymentMethod).toUpperCase()
      : "COD";

    // 1. Fetch product to get verified price, stock, and EMI settings
    const prodRes = await fetch(
      `${SUPABASE_URL}/rest/v1/Product?id=eq.${encodeURIComponent(productId)}&select=id,name,indicativePrice,images,stockQuantity,availability,emiEnabled,noCostEmi,emiInterestRate`,
      {
        headers: getHeaders(),
        cache: "no-store",
      }
    );

    if (!prodRes.ok) {
      return NextResponse.json({ error: "Could not find product details" }, { status: 404 });
    }

    const prods = await prodRes.json();
    if (!prods || prods.length === 0) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 });
    }

    const prod = prods[0];
    const currentStock =
      prod.stockQuantity !== undefined && prod.stockQuantity !== null ? Number(prod.stockQuantity) : 10;

    if (prod.availability === "OUT_OF_STOCK" || currentStock <= 0) {
      return NextResponse.json(
        { error: "Sorry, this product is currently out of stock." },
        { status: 400 }
      );
    }

    if (qty > currentStock) {
      return NextResponse.json(
        { error: `Only ${currentStock} unit(s) available in stock.` },
        { status: 400 }
      );
    }

    const unitPrice = Number(prod.indicativePrice) || 0;
    const subtotalAmount = unitPrice * qty;

    // 2. Validate Coupon / Token Code server-side if supplied
    let appliedCouponCode: string | null = null;
    let appliedCouponId: string | null = null;
    let appliedCouponUsedCount = 0;
    let discountAmount = 0;

    if (couponCode && String(couponCode).trim()) {
      const cleanCode = String(couponCode).trim().toUpperCase();
      const cpnRes = await fetch(
        `${SUPABASE_URL}/rest/v1/CouponOffer?code=eq.${encodeURIComponent(cleanCode)}&select=*`,
        {
          headers: getHeaders(),
          cache: "no-store",
        }
      );

      if (cpnRes.ok) {
        const list = await cpnRes.json();
        if (list && list.length > 0) {
          const coupon = list[0];
          const check = evaluateCouponDiscount(coupon, prod.id, subtotalAmount, normalizedPm);
          if (!check.valid) {
            return NextResponse.json({ error: check.error || "Invalid coupon code" }, { status: 400 });
          }
          appliedCouponCode = coupon.code;
          appliedCouponId = coupon.id;
          appliedCouponUsedCount = Number(coupon.usedCount) || 0;
          discountAmount = check.discountAmount;
        } else {
          return NextResponse.json({ error: `Coupon code "${cleanCode}" not found.` }, { status: 400 });
        }
      }
    }

    const totalAmount = Math.max(0, subtotalAmount - discountAmount);

    // 2.5 Validate & calculate EMI plan server-side if paymentMethod === "EMI"
    let isEmi = false;
    let emiPlanData: ReturnType<typeof calculateEmiPlan> | null = null;

    if (normalizedPm === "EMI") {
      const eligible = isProductEmiEligible(
        totalAmount,
        prod.emiEnabled,
        prod.noCostEmi
      );
      if (!eligible) {
        return NextResponse.json(
          { error: "EMI is not eligible for this order amount or product." },
          { status: 400 }
        );
      }
      const requestedTenure = Math.max(3, Math.min(24, parseInt(emiTenureMonths, 10) || 6));
      const rate = prod.emiInterestRate !== undefined && prod.emiInterestRate !== null ? Number(prod.emiInterestRate) : 15;
      emiPlanData = calculateEmiPlan(totalAmount, requestedTenure, rate, Boolean(prod.noCostEmi));
      isEmi = true;
    }

    let thumbImage = "";
    try {
      const parsed = JSON.parse(prod.images);
      thumbImage = parsed[0] || "";
    } catch {
      thumbImage = prod.images || "";
    }

    // 3. Generate unique order IDs
    const nowIso = new Date().toISOString();
    const orderNumber = `AVN-${Date.now().toString().slice(-6)}-${Math.floor(100 + Math.random() * 900)}`;
    const orderId = `ord_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
    const itemId = `item_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;

    // 4. Insert Order
    const orderPayload = {
      id: orderId,
      orderNumber,
      customerName: customerName.trim(),
      customerPhone: customerPhone.trim(),
      customerEmail: (customerEmail || "").trim() || null,
      customerAddress: customerAddress.trim(),
      city: (city || "").trim(),
      state: (state || "").trim(),
      pincode: pincode.trim(),
      paymentMethod: normalizedPm,
      paymentStatus: normalizedPm === "COD" ? "PENDING" : "AWAITING_PAYMENT",
      couponCode: appliedCouponCode,
      discountAmount,
      subtotalAmount,
      isEmi,
      emiTenureMonths: emiPlanData ? emiPlanData.months : null,
      emiMonthlyAmount: emiPlanData ? emiPlanData.monthlyEmi : null,
      emiInterestRate: emiPlanData ? emiPlanData.annualRate : null,
      emiTotalPayable: emiPlanData ? emiPlanData.totalPayable : null,
      emiPlanLabel: emiPlanData ? emiPlanData.label : null,
      notes: (notes || "").trim() || null,
      status: "PENDING",
      totalAmount,
      currency: "INR",
      createdAt: nowIso,
      updatedAt: nowIso,
    };

    const createOrderRes = await fetch(`${SUPABASE_URL}/rest/v1/Order`, {
      method: "POST",
      headers: getHeaders(),
      body: JSON.stringify(orderPayload),
    });

    if (!createOrderRes.ok) {
      const errText = await createOrderRes.text();
      console.error("Failed to insert Order:", createOrderRes.status, errText);
      return NextResponse.json({ error: "Failed to place order in system" }, { status: 500 });
    }

    // 5. Insert OrderItem with selected size & color
    const itemPayload = {
      id: itemId,
      orderId,
      productId: prod.id,
      productTitle: prod.name,
      productImage: thumbImage,
      quantity: qty,
      unitPrice,
      selectedSize: selectedSize ? String(selectedSize).trim() : null,
      selectedColor: selectedColor ? String(selectedColor).trim() : null,
      createdAt: nowIso,
    };

    const createItemRes = await fetch(`${SUPABASE_URL}/rest/v1/OrderItem`, {
      method: "POST",
      headers: getHeaders(),
      body: JSON.stringify(itemPayload),
    });

    if (!createItemRes.ok) {
      const errText = await createItemRes.text();
      console.error("Failed to insert OrderItem:", createItemRes.status, errText);
    }

    // 6. Decrement Product stockQuantity & increment Coupon usage safely
    const remainingStock = Math.max(0, currentStock - qty);
    await fetch(`${SUPABASE_URL}/rest/v1/Product?id=eq.${encodeURIComponent(prod.id)}`, {
      method: "PATCH",
      headers: getHeaders(),
      body: JSON.stringify({
        stockQuantity: remainingStock,
        availability: remainingStock === 0 ? "OUT_OF_STOCK" : prod.availability,
        updatedAt: nowIso,
      }),
    }).catch(() => {});

    if (appliedCouponId) {
      await fetch(`${SUPABASE_URL}/rest/v1/CouponOffer?id=eq.${encodeURIComponent(appliedCouponId)}`, {
        method: "PATCH",
        headers: getHeaders(),
        body: JSON.stringify({
          usedCount: appliedCouponUsedCount + 1,
          updatedAt: nowIso,
        }),
      }).catch(() => {});
    }

    return NextResponse.json({
      success: true,
      order: {
        id: orderId,
        orderNumber,
        productName: prod.name,
        quantity: qty,
        selectedSize: itemPayload.selectedSize,
        selectedColor: itemPayload.selectedColor,
        subtotalAmount,
        couponCode: appliedCouponCode,
        discountAmount,
        totalAmount,
        paymentMethod: orderPayload.paymentMethod,
        paymentStatus: orderPayload.paymentStatus,
        isEmi,
        emiTenureMonths: orderPayload.emiTenureMonths,
        emiMonthlyAmount: orderPayload.emiMonthlyAmount,
        emiInterestRate: orderPayload.emiInterestRate,
        emiTotalPayable: orderPayload.emiTotalPayable,
        emiPlanLabel: orderPayload.emiPlanLabel,
        customerName: orderPayload.customerName,
        customerPhone: orderPayload.customerPhone,
        customerAddress: orderPayload.customerAddress,
        city: orderPayload.city,
        pincode: orderPayload.pincode,
      },
    });
  } catch (err: any) {
    console.error("Order placement exception:", err);
    return NextResponse.json({ error: err.message || "Internal server error" }, { status: 500 });
  }
}
