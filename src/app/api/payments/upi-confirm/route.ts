import { NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL || "https://ibrzfiwskfhlkfdjbyfv.supabase.co";
const SUPABASE_KEY =
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImlicnpmaXdza2ZobGtmZGpieWZ2Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTUyNjY1NjcsImV4cCI6MjExMDg0MjU2N30.XQALfrWAZbazKNZJpbxXAYr9DBr7IUURKE45jjsfF3o";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const orderId = String(body.orderId || "").trim();
    const utrNumber = String(body.utrNumber || "").trim().toUpperCase();

    if (!orderId) {
      return NextResponse.json({ error: "Order ID is required." }, { status: 400 });
    }
    if (!utrNumber || !/^[A-Z0-9]{8,24}$/.test(utrNumber)) {
      return NextResponse.json(
        { error: "Please enter a valid 12-digit UPI UTR / Transaction Reference number." },
        { status: 400 }
      );
    }

    const res = await fetch(`${SUPABASE_URL}/rest/v1/Order?id=eq.${encodeURIComponent(orderId)}`, {
      method: "PATCH",
      headers: {
        apikey: SUPABASE_KEY,
        Authorization: `Bearer ${SUPABASE_KEY}`,
        "Content-Type": "application/json",
        Prefer: "return=representation",
      },
      body: JSON.stringify({
        paymentReference: utrNumber,
        paymentStatus: "PAYMENT_SUBMITTED",
        updatedAt: new Date().toISOString(),
      }),
    });

    if (!res.ok) {
      return NextResponse.json({ error: "Failed to record UPI transaction reference." }, { status: 500 });
    }

    const updated = await res.json();
    if (!updated || updated.length === 0) {
      return NextResponse.json({ error: "Order not found." }, { status: 404 });
    }

    return NextResponse.json({
      success: true,
      paymentStatus: "PAYMENT_SUBMITTED",
      paymentReference: utrNumber,
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || "Failed to confirm UPI payment" }, { status: 500 });
  }
}
