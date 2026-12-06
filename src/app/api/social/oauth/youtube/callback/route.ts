import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import {
  getCloudSocialStatus,
  getPublicSiteOrigin,
  logSecurityAudit,
  saveSocialSettings,
  updateChannelRow,
} from "@/lib/socialCloud";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const origin = getPublicSiteOrigin(req.url);
  const user = await getCurrentUser();
  if (!user || user.role !== "ADMIN") {
    return NextResponse.redirect(
      `${origin}/admin/social?oauthError=${encodeURIComponent("Admin login required.")}`
    );
  }

  const { searchParams } = new URL(req.url);
  const code = searchParams.get("code");
  const state = searchParams.get("state");
  const errorParam = searchParams.get("error");

  if (errorParam) {
    return NextResponse.redirect(
      `${origin}/admin/social?oauthError=${encodeURIComponent(`YouTube authorization cancelled: ${errorParam}`)}`
    );
  }

  const savedState = req.cookies.get("avnivo_yt_oauth_state")?.value;
  if (!code || !state || !savedState || state !== savedState) {
    return NextResponse.redirect(
      `${origin}/admin/social?oauthError=${encodeURIComponent("Invalid OAuth security state. Please try connecting again.")}`
    );
  }

  const status = await getCloudSocialStatus();
  const redirectUri = `${origin}/api/social/oauth/youtube/callback`;

  try {
    const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        code,
        client_id: status.secrets.youtubeClientId,
        client_secret: status.secrets.youtubeClientSecret,
        redirect_uri: redirectUri,
        grant_type: "authorization_code",
      }),
    });

    const tokenData = await tokenRes.json();
    if (!tokenRes.ok || !tokenData.access_token) {
      return NextResponse.redirect(
        `${origin}/admin/social?oauthError=${encodeURIComponent(
          tokenData.error_description || tokenData.error || "Failed to exchange Google OAuth token."
        )}`
      );
    }

    // Fetch connected YouTube channel info
    let channelTitle = "AVNIVO YouTube Channel";
    let channelCustomUrl = "@AVNIVOOfficialindia";
    let channelId = "";

    try {
      const chRes = await fetch(
        "https://www.googleapis.com/youtube/v3/channels?part=snippet&mine=true",
        {
          headers: { Authorization: `Bearer ${tokenData.access_token}` },
        }
      );
      if (chRes.ok) {
        const chData = await chRes.json();
        const item = chData.items?.[0];
        if (item) {
          channelId = item.id || "";
          channelTitle = item.snippet?.title || channelTitle;
          channelCustomUrl = item.snippet?.customUrl || channelCustomUrl;
        }
      }
    } catch {}

    const toSave: Record<string, string> = {
      youtubeAccessToken: tokenData.access_token,
      youtubeChannelTitle: channelTitle,
    };
    if (tokenData.refresh_token) {
      toSave.youtubeRefreshToken = tokenData.refresh_token;
    }

    await saveSocialSettings(toSave);
    await updateChannelRow("YOUTUBE", {
      accountName: channelTitle,
      accountHandle: channelCustomUrl,
      profileUrl: channelId
        ? `https://www.youtube.com/channel/${channelId}`
        : "https://www.youtube.com/@AVNIVOOfficialindia",
      isConnected: true,
      authStatus: "CLOUD_OAUTH_CONNECTED",
    });

    await logSecurityAudit("YOUTUBE_OAUTH_CONNECTED", user.email, {
      channelTitle,
      channelCustomUrl,
    });

    const res = NextResponse.redirect(`${origin}/admin/social?oauthSuccess=youtube`);
    res.cookies.delete("avnivo_yt_oauth_state");
    return res;
  } catch (err: any) {
    return NextResponse.redirect(
      `${origin}/admin/social?oauthError=${encodeURIComponent(err.message || "YouTube OAuth failed")}`
    );
  }
}
