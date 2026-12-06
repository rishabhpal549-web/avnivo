import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import { getServerPaymentConfig } from "@/lib/paymentSettings";

export const dynamic = "force-dynamic";

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL || "https://ibrzfiwskfhlkfdjbyfv.supabase.co";
const SUPABASE_KEY =
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImlicnpmaXdza2ZobGtmZGpieWZ2Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTUyNjY1NjcsImV4cCI6MjExMDg0MjU2N30.XQALfrWAZbazKNZJpbxXAYr9DBr7IUURKE45jjsfF3o";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      orderId,
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
    } = body;

    if (!orderId || !razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return NextResponse.json({ error: "Missing Razorpay payment verification parameters." }, { status: 400 });
    }

    const cfg = await getServerPaymentConfig();
    if (!cfg.razorpayKeySecret) {
      return NextResponse.json({ error: "Razorpay secret not configured." }, { status: 500 });
    }

    const generatedSignature = crypto
      .createHmac("sha256", cfg.razorpayKeySecret)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest("hex");

    const sigBuf = Buffer.from(String(razorpay_signature), "utf8");
    const genBuf = Buffer.from(generatedSignature, "utf8");

    if (sigBuf.length !== genBuf.length || !crypto.timingSafeEqual(sigBuf, genBuf)) {
      return NextResponse.json({ error: "Invalid payment signature verification." }, { status: 400 });
    }

    const patchRes = await fetch(`${SUPABASE_URL}/rest/v1/Order?id=eq.${encodeURIComponent(orderId)}`, {
      method: "PATCH",
      headers: {
        apikey: SUPABASE_KEY,
        Authorization: `Bearer ${SUPABASE_KEY}`,
        "Content-Type": "application/json",
        Prefer: "return=representation",
      },
      body: JSON.stringify({
        paymentStatus: "PAID",
        status: "CONFIRMED",
        paymentReference: razorpay_payment_id,
        razorpayOrderId: razorpay_order_id,
        razorpayPaymentId: razorpay_payment_id,
        updatedAt: new Date().toISOString(),
      }),
    });

    if (!patchRes.ok) {
      return NextResponse.json({ error: "Payment verified, but failed to update order status." }, { status: 500 });
    }

    return NextResponse.json({
      success: true,
      paymentStatus: "PAID",
      paymentReference: razorpay_payment_id,
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || "Payment verification error" }, { status: 500 });
  }
}
