const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL || "https://ibrzfiwskfhlkfdjbyfv.supabase.co";
const SUPABASE_KEY =
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImlicnpmaXdza2ZobGtmZGpieWZ2Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTUyNjY1NjcsImV4cCI6MjExMDg0MjU2N30.XQALfrWAZbazKNZJpbxXAYr9DBr7IUURKE45jjsfF3o";

export interface PaymentConfig {
  upiEnabled: boolean;
  merchantUpiId: string;
  merchantUpiIdSecondary: string;
  merchantUpiName: string;
  razorpayEnabled: boolean;
  razorpayKeyId: string;
  razorpayKeySecret: string;
}

export async function getServerPaymentConfig(): Promise<PaymentConfig> {
  const map: Record<string, any> = {};
  try {
    const res = await fetch(`${SUPABASE_URL}/rest/v1/SiteSetting?select=key,value`, {
      headers: {
        apikey: SUPABASE_KEY,
        Authorization: `Bearer ${SUPABASE_KEY}`,
      },
      cache: "no-store",
    });

    if (res.ok) {
      const rows = await res.json();
      for (const row of rows || []) {
        try {
          map[row.key] = JSON.parse(row.value);
        } catch {
          map[row.key] = row.value;
        }
      }
    }
  } catch (err) {
    console.error("Failed to load SiteSetting payment config:", err);
  }

  const merchantUpiId = String(map.merchantUpiId || process.env.MERCHANT_UPI_ID || "").trim();
  const merchantUpiIdSecondary = String(map.merchantUpiIdSecondary || "").trim();
  const merchantUpiName = String(map.merchantUpiName || process.env.MERCHANT_UPI_NAME || "AVNIVO Store").trim();
  const upiEnabled =
    map.upiEnabled !== undefined
      ? Boolean(map.upiEnabled) && (merchantUpiId.length > 0 || merchantUpiIdSecondary.length > 0)
      : merchantUpiId.length > 0 || merchantUpiIdSecondary.length > 0;

  const razorpayKeyId = String(map.razorpayKeyId || process.env.RAZORPAY_KEY_ID || "").trim();
  const razorpayKeySecret = String(map.razorpayKeySecret || process.env.RAZORPAY_KEY_SECRET || "").trim();
  const razorpayEnabled =
    Boolean(map.razorpayEnabled || process.env.RAZORPAY_KEY_ID) &&
    razorpayKeyId.length > 0 &&
    razorpayKeySecret.length > 0;

  return {
    upiEnabled,
    merchantUpiId,
    merchantUpiIdSecondary,
    merchantUpiName,
    razorpayEnabled,
    razorpayKeyId,
    razorpayKeySecret,
  };
}
