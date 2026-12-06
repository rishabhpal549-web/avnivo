import { NextRequest, NextResponse } from "next/server";
import { getServerPaymentConfig } from "@/lib/paymentSettings";

export const dynamic = "force-dynamic";

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL || "https://ibrzfiwskfhlkfdjbyfv.supabase.co";
const SUPABASE_KEY =
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImlicnpmaXdza2ZobGtmZGpieWZ2Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTUyNjY1NjcsImV4cCI6MjExMDg0MjU2N30.XQALfrWAZbazKNZJpbxXAYr9DBr7IUURKE45jjsfF3o";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const orderId = String(body.orderId || "").trim();
    if (!orderId) {
      return NextResponse.json({ error: "Order ID is required." }, { status: 400 });
    }

    const cfg = await getServerPaymentConfig();
    if (!cfg.razorpayEnabled || !cfg.razorpayKeyId || !cfg.razorpayKeySecret) {
      return NextResponse.json(
        { error: "Razorpay gateway is not configured yet in Admin Website Settings." },
        { status: 400 }
      );
    }

    // Fetch verified order total from Supabase
    const orderRes = await fetch(
      `${SUPABASE_URL}/rest/v1/Order?id=eq.${encodeURIComponent(orderId)}&select=id,orderNumber,totalAmount,currency`,
      {
        headers: {
          apikey: SUPABASE_KEY,
          Authorization: `Bearer ${SUPABASE_KEY}`,
        },
        cache: "no-store",
      }
    );

    if (!orderRes.ok) {
      return NextResponse.json({ error: "Could not locate order." }, { status: 404 });
    }

    const orders = await orderRes.json();
    if (!orders || orders.length === 0) {
      return NextResponse.json({ error: "Order not found." }, { status: 404 });
    }

    const order = orders[0];
    const amountPaise = Math.max(100, Math.round(Number(order.totalAmount) * 100));

    const authHeader = Buffer.from(`${cfg.razorpayKeyId}:${cfg.razorpayKeySecret}`).toString("base64");
    const rzpRes = await fetch("https://api.razorpay.com/v1/orders", {
      method: "POST",
      headers: {
        Authorization: `Basic ${authHeader}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        amount: amountPaise,
        currency: order.currency || "INR",
        receipt: order.orderNumber,
        notes: {
          avnivoOrderId: order.id,
        },
      }),
    });

    const rzpData = await rzpRes.json();
    if (!rzpRes.ok || !rzpData.id) {
      console.error("Razorpay order creation failed:", rzpData);
      return NextResponse.json(
        { error: rzpData?.error?.description || "Failed to initiate Razorpay payment." },
        { status: 502 }
      );
    }

    // Store razorpayOrderId on Order
    await fetch(`${SUPABASE_URL}/rest/v1/Order?id=eq.${encodeURIComponent(order.id)}`, {
      method: "PATCH",
      headers: {
        apikey: SUPABASE_KEY,
        Authorization: `Bearer ${SUPABASE_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        razorpayOrderId: rzpData.id,
        paymentStatus: "AWAITING_PAYMENT",
        updatedAt: new Date().toISOString(),
      }),
    });

    return NextResponse.json({
      success: true,
      razorpayOrderId: rzpData.id,
      amountPaise,
      currency: order.currency || "INR",
      keyId: cfg.razorpayKeyId,
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || "Razorpay initialization failed" }, { status: 500 });
  }
}
