import { NextRequest, NextResponse } from "next/server";
import { evaluateCouponDiscount } from "@/lib/coupons";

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
  };
}

// GET active offers for a product (or global offers)
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const productId = searchParams.get("productId") || "";

    const res = await fetch(
      `${SUPABASE_URL}/rest/v1/CouponOffer?isActive=eq.true&select=id,code,title,description,offerCategory,discountType,discountValue,maxDiscount,minOrderAmount,applicableProductId,paymentMethodFilter,usageLimit,usedCount,expiresAt&order=createdAt.desc`,
      {
        headers: getHeaders(),
        cache: "no-store",
      }
    );

    if (!res.ok) {
      return NextResponse.json({ coupons: [] });
    }

    const allActive: any[] = await res.json();
    const now = Date.now();

    const filtered = allActive.filter((c) => {
      if (c.expiresAt && new Date(c.expiresAt).getTime() < now) return false;
      if (c.usageLimit && c.usedCount >= c.usageLimit) return false;
      if (productId && c.applicableProductId && c.applicableProductId !== productId) return false;
      if (!productId && c.applicableProductId) return false;
      return true;
    });

    return NextResponse.json({ coupons: filtered });
  } catch {
    return NextResponse.json({ coupons: [] });
  }
}

// POST validate a coupon code for checkout
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const cleanCode = String(body.code || "").trim().toUpperCase();
    const productId = String(body.productId || "");
    const subtotal = Number(body.subtotalAmount) || 0;
    const paymentMethod = String(body.paymentMethod || "COD");

    if (!cleanCode) {
      return NextResponse.json({ error: "Please enter a coupon or token code." }, { status: 400 });
    }

    const res = await fetch(
      `${SUPABASE_URL}/rest/v1/CouponOffer?code=eq.${encodeURIComponent(cleanCode)}&select=*`,
      {
        headers: getHeaders(),
        cache: "no-store",
      }
    );

    if (!res.ok) {
      return NextResponse.json({ error: "Could not verify coupon code." }, { status: 500 });
    }

    const list = await res.json();
    if (!list || list.length === 0) {
      return NextResponse.json({ error: `Invalid coupon or token code "${cleanCode}".` }, { status: 404 });
    }

    const coupon = list[0];
    const check = evaluateCouponDiscount(coupon, productId, subtotal, paymentMethod);
    if (!check.valid) {
      return NextResponse.json({ error: check.error }, { status: 400 });
    }

    return NextResponse.json({
      valid: true,
      coupon: {
        id: coupon.id,
        code: coupon.code,
        title: coupon.title,
        offerCategory: coupon.offerCategory,
        discountType: coupon.discountType,
        discountValue: coupon.discountValue,
        paymentMethodFilter: coupon.paymentMethodFilter,
      },
      discountAmount: check.discountAmount,
      finalAmount: Math.max(0, subtotal - check.discountAmount),
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || "Validation failed" }, { status: 500 });
  }
}
