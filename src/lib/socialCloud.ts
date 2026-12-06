const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL || "https://ibrzfiwskfhlkfdjbyfv.supabase.co";
const SUPABASE_KEY =
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImlicnpmaXdza2ZobGtmZGpieWZ2Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTUyNjY1NjcsImV4cCI6MjExMDg0MjU2N30.XQALfrWAZbazKNZJpbxXAYr9DBr7IUURKE45jjsfF3o";

function getHeaders(prefer = "return=representation") {
  return {
    apikey: SUPABASE_KEY,
    Authorization: `Bearer ${SUPABASE_KEY}`,
    "Content-Type": "application/json",
    Prefer: prefer,
  };
}

export async function getSocialSiteSettingsMap(): Promise<Record<string, string>> {
  const map: Record<string, string> = {};
  try {
    const res = await fetch(`${SUPABASE_URL}/rest/v1/SiteSetting?select=key,value`, {
      headers: getHeaders(),
      cache: "no-store",
    });
    if (res.ok) {
      const rows = await res.json();
      for (const r of rows || []) {
        map[r.key] = String(r.value ?? "");
      }
    }
  } catch (err) {
    console.error("Failed reading SiteSetting:", err);
  }
  return map;
}

export async function saveSocialSettings(entries: Record<string, string>) {
  const nowIso = new Date().toISOString();
  for (const [key, value] of Object.entries(entries)) {
    await fetch(`${SUPABASE_URL}/rest/v1/SiteSetting`, {
      method: "POST",
      headers: getHeaders("resolution=merge-duplicates"),
      body: JSON.stringify({ key, value, updatedAt: nowIso }),
    });
  }
}

export async function deleteSocialSettings(keys: string[]) {
  for (const key of keys) {
    await fetch(`${SUPABASE_URL}/rest/v1/SiteSetting?key=eq.${encodeURIComponent(key)}`, {
      method: "DELETE",
      headers: getHeaders(),
    });
  }
}

export async function getCloudSocialStatus() {
  const map = await getSocialSiteSettingsMap();

  const youtubeClientId = map.youtubeClientId || process.env.GOOGLE_CLIENT_ID || "";
  const youtubeClientSecret = map.youtubeClientSecret || process.env.GOOGLE_CLIENT_SECRET || "";
  const youtubeAccessToken = map.youtubeAccessToken || "";
  const youtubeRefreshToken = map.youtubeRefreshToken || "";
  const youtubeChannelTitle = map.youtubeChannelTitle || "";

  const instagramAppId = map.instagramAppId || process.env.META_APP_ID || "";
  const instagramAppSecret = map.instagramAppSecret || process.env.META_APP_SECRET || "";
  const instagramAccessToken = map.instagramAccessToken || "";
  const instagramUserId = map.instagramUserId || "";
  const instagramUsername = map.instagramUsername || "";

  const socialPublishPaused = map.socialPublishPaused === "true";

  return {
    socialPublishPaused,
    youtube: {
      clientId: youtubeClientId,
      hasClientSecret: Boolean(youtubeClientSecret),
      oauthConnected: Boolean(youtubeAccessToken || youtubeRefreshToken),
      channelTitle: youtubeChannelTitle,
    },
    instagram: {
      appId: instagramAppId,
      hasAppSecret: Boolean(instagramAppSecret),
      oauthConnected: Boolean(instagramAccessToken && instagramUserId),
      userId: instagramUserId,
      username: instagramUsername,
    },
    secrets: {
      youtubeClientId,
      youtubeClientSecret,
      youtubeAccessToken,
      youtubeRefreshToken,
      instagramAppId,
      instagramAppSecret,
      instagramAccessToken,
      instagramUserId,
    },
  };
}

export async function logSecurityAudit(action: string, performedBy: string, details: any) {
  try {
    await fetch(`${SUPABASE_URL}/rest/v1/SecurityAuditRecord`, {
      method: "POST",
      headers: getHeaders(),
      body: JSON.stringify({
        id: `aud_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        action,
        performedBy,
        details: typeof details === "string" ? details : JSON.stringify(details),
        isEmergencyAction: false,
        createdAt: new Date().toISOString(),
      }),
    });
  } catch {}
}

export async function updateChannelRow(
  platform: string,
  fields: {
    accountHandle?: string;
    accountName?: string;
    profileUrl?: string;
    isConnected?: boolean;
    authStatus?: string;
  }
) {
  const nowIso = new Date().toISOString();
  // Check if row exists
  const checkRes = await fetch(
    `${SUPABASE_URL}/rest/v1/SocialChannelAccount?platform=eq.${encodeURIComponent(platform)}&select=id`,
    { headers: getHeaders(), cache: "no-store" }
  );
  const existing = checkRes.ok ? await checkRes.json() : [];

  if (existing && existing.length > 0) {
    await fetch(`${SUPABASE_URL}/rest/v1/SocialChannelAccount?platform=eq.${encodeURIComponent(platform)}`, {
      method: "PATCH",
      headers: getHeaders(),
      body: JSON.stringify({
        ...fields,
        lastSyncAt: nowIso,
        updatedAt: nowIso,
      }),
    });
  } else {
    await fetch(`${SUPABASE_URL}/rest/v1/SocialChannelAccount`, {
      method: "POST",
      headers: getHeaders(),
      body: JSON.stringify({
        id: `soc_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        platform,
        accountHandle: fields.accountHandle || "",
        accountName: fields.accountName || platform,
        profileUrl: fields.profileUrl || "",
        isConnected: Boolean(fields.isConnected),
        authStatus: fields.authStatus || "NOT_CONFIGURED",
        lastSyncAt: nowIso,
        createdAt: nowIso,
        updatedAt: nowIso,
      }),
    });
  }
}

export function getPublicSiteOrigin(reqUrl: string): string {
  try {
    const u = new URL(reqUrl);
    if (u.hostname.includes("avnivo.in")) {
      return "https://www.avnivo.in";
    }
    return `${u.protocol}//${u.host}`;
  } catch {
    return "https://www.avnivo.in";
  }
}
