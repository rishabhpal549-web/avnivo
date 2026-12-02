import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";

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

export async function GET() {
  const user = await getCurrentUser();
  if (!user || user.role !== "ADMIN") {
    return NextResponse.json({ error: "Unauthorized access" }, { status: 403 });
  }

  try {
    const [couponsRes, productsRes] = await Promise.all([
      fetch(`${SUPABASE_URL}/rest/v1/CouponOffer?select=*&order=createdAt.desc`, {
        headers: getHeaders(),
        cache: "no-store",
      }),
      fetch(`${SUPABASE_URL}/rest/v1/Product?select=id,name,indicativePrice&order=name.asc`, {
        headers: getHeaders(),
        cache: "no-store",
      }),
    ]);

    if (!couponsRes.ok) {
      const errText = await couponsRes.text();
      return NextResponse.json({ error: errText || "Failed to fetch coupons" }, { status: couponsRes.status });
    }

    const coupons = await couponsRes.json();
    const products = productsRes.ok ? await productsRes.json() : [];

    return NextResponse.json({ coupons, products });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || "Failed to fetch coupons" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user || user.role !== "ADMIN") {
    return NextResponse.json({ error: "Unauthorized access" }, { status: 403 });
  }

  try {
    const body = await req.json();
    const cleanCode = String(body.code || "")
      .trim()
      .toUpperCase()
      .replace(/[^A-Z0-9_-]/g, "");

    if (!cleanCode || cleanCode.length < 3) {
      return NextResponse.json(
        { error: "Coupon/Token code must be at least 3 alphanumeric characters." },
        { status: 400 }
      );
    }

    if (!body.title || !String(body.title).trim()) {
      return NextResponse.json({ error: "Offer title is required." }, { status: 400 });
    }

    const discountValue = Number(body.discountValue) || 0;
    if (discountValue <= 0) {
      return NextResponse.json({ error: "Discount value must be greater than 0." }, { status: 400 });
    }

    const nowIso = new Date().toISOString();
    const payload = {
      id: `cpn_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      code: cleanCode,
      title: String(body.title).trim(),
      description: body.description ? String(body.description).trim() : null,
      offerCategory: body.offerCategory || "COUPON",
      discountType: body.discountType === "FIXED" ? "FIXED" : "PERCENT",
      discountValue,
      maxDiscount: body.maxDiscount ? Number(body.maxDiscount) : null,
      minOrderAmount: Number(body.minOrderAmount) || 0,
      applicableProductId: body.applicableProductId ? String(body.applicableProductId) : null,
      paymentMethodFilter: body.paymentMethodFilter || "ALL",
      isActive: body.isActive !== undefined ? Boolean(body.isActive) : true,
      usageLimit: body.usageLimit ? parseInt(body.usageLimit, 10) : null,
      usedCount: 0,
      expiresAt: body.expiresAt ? new Date(body.expiresAt).toISOString() : null,
      createdAt: nowIso,
      updatedAt: nowIso,
    };

    const res = await fetch(`${SUPABASE_URL}/rest/v1/CouponOffer`, {
      method: "POST",
      headers: getHeaders(),
      body: JSON.stringify(payload),
    });

    if (!res.ok) {
      const errText = await res.text();
      if (errText.toLowerCase().includes("duplicate") || errText.toLowerCase().includes("unique")) {
        return NextResponse.json(
          { error: `Code "${cleanCode}" already exists. Please use a unique code.` },
          { status: 409 }
        );
      }
      return NextResponse.json({ error: errText || "Failed to create offer" }, { status: res.status });
    }

    const [created] = await res.json();
    return NextResponse.json({ success: true, coupon: created });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || "Failed to create offer" }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user || user.role !== "ADMIN") {
    return NextResponse.json({ error: "Unauthorized access" }, { status: 403 });
  }

  try {
    const body = await req.json();
    const { id } = body;
    if (!id) {
      return NextResponse.json({ error: "Coupon ID is required" }, { status: 400 });
    }

    const updatePayload: any = {
      updatedAt: new Date().toISOString(),
    };

    if (body.code !== undefined) {
      updatePayload.code = String(body.code)
        .trim()
        .toUpperCase()
        .replace(/[^A-Z0-9_-]/g, "");
    }
    if (body.title !== undefined) updatePayload.title = String(body.title).trim();
    if (body.description !== undefined) updatePayload.description = body.description ? String(body.description).trim() : null;
    if (body.offerCategory !== undefined) updatePayload.offerCategory = body.offerCategory;
    if (body.discountType !== undefined) updatePayload.discountType = body.discountType === "FIXED" ? "FIXED" : "PERCENT";
    if (body.discountValue !== undefined) updatePayload.discountValue = Number(body.discountValue) || 0;
    if (body.maxDiscount !== undefined) updatePayload.maxDiscount = body.maxDiscount ? Number(body.maxDiscount) : null;
    if (body.minOrderAmount !== undefined) updatePayload.minOrderAmount = Number(body.minOrderAmount) || 0;
    if (body.applicableProductId !== undefined) updatePayload.applicableProductId = body.applicableProductId || null;
    if (body.paymentMethodFilter !== undefined) updatePayload.paymentMethodFilter = body.paymentMethodFilter || "ALL";
    if (body.isActive !== undefined) updatePayload.isActive = Boolean(body.isActive);
    if (body.usageLimit !== undefined) updatePayload.usageLimit = body.usageLimit ? parseInt(body.usageLimit, 10) : null;
    if (body.expiresAt !== undefined) updatePayload.expiresAt = body.expiresAt ? new Date(body.expiresAt).toISOString() : null;

    const res = await fetch(`${SUPABASE_URL}/rest/v1/CouponOffer?id=eq.${encodeURIComponent(id)}`, {
      method: "PATCH",
      headers: getHeaders(),
      body: JSON.stringify(updatePayload),
    });

    if (!res.ok) {
      const errText = await res.text();
      return NextResponse.json({ error: errText || "Failed to update offer" }, { status: res.status });
    }

    const [updated] = await res.json();
    return NextResponse.json({ success: true, coupon: updated });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || "Failed to update offer" }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user || user.role !== "ADMIN") {
    return NextResponse.json({ error: "Unauthorized access" }, { status: 403 });
  }

  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");
    if (!id) {
      return NextResponse.json({ error: "Coupon ID is required" }, { status: 400 });
    }

    const res = await fetch(`${SUPABASE_URL}/rest/v1/CouponOffer?id=eq.${encodeURIComponent(id)}`, {
      method: "DELETE",
      headers: getHeaders(),
    });

    if (!res.ok) {
      return NextResponse.json({ error: "Failed to delete offer" }, { status: res.status });
    }

    return NextResponse.json({ success: true });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || "Failed to delete offer" }, { status: 500 });
  }
}
