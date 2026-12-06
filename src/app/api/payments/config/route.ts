import { NextResponse } from "next/server";
import { getServerPaymentConfig } from "@/lib/paymentSettings";

export const dynamic = "force-dynamic";

export async function GET() {
  const cfg = await getServerPaymentConfig();
  return NextResponse.json({
    upiEnabled: cfg.upiEnabled,
    merchantUpiId: cfg.upiEnabled ? cfg.merchantUpiId : "",
    merchantUpiName: cfg.merchantUpiName,
    razorpayEnabled: cfg.razorpayEnabled,
    razorpayKeyId: cfg.razorpayEnabled ? cfg.razorpayKeyId : "",
  });
}
