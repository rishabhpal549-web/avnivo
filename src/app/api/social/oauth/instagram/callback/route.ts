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
  const errorReason = searchParams.get("error_description") || searchParams.get("error");

  if (errorReason) {
    return NextResponse.redirect(
      `${origin}/admin/social?oauthError=${encodeURIComponent(`Instagram connection cancelled: ${errorReason}`)}`
    );
  }

  const savedState = req.cookies.get("avnivo_ig_oauth_state")?.value;
  if (!code || !state || !savedState || state !== savedState) {
    return NextResponse.redirect(
      `${origin}/admin/social?oauthError=${encodeURIComponent("Invalid OAuth security state. Please try connecting again.")}`
    );
  }

  const status = await getCloudSocialStatus();
  const redirectUri = `${origin}/api/social/oauth/instagram/callback`;

  try {
    // 1. Exchange code for short-lived token
    const tokenUrl = new URL("https://graph.facebook.com/v20.0/oauth/access_token");
    tokenUrl.searchParams.set("client_id", status.secrets.instagramAppId);
    tokenUrl.searchParams.set("redirect_uri", redirectUri);
    tokenUrl.searchParams.set("client_secret", status.secrets.instagramAppSecret);
    tokenUrl.searchParams.set("code", code);

    const tokenRes = await fetch(tokenUrl.toString());
    const tokenData = await tokenRes.json();

    if (!tokenRes.ok || !tokenData.access_token) {
      return NextResponse.redirect(
        `${origin}/admin/social?oauthError=${encodeURIComponent(
          tokenData?.error?.message || "Failed to exchange Meta OAuth token."
        )}`
      );
    }

    let finalToken = tokenData.access_token;

    // 2. Exchange for 60-day long-lived token
    try {
      const longUrl = new URL("https://graph.facebook.com/v20.0/oauth/access_token");
      longUrl.searchParams.set("grant_type", "fb_exchange_token");
      longUrl.searchParams.set("client_id", status.secrets.instagramAppId);
      longUrl.searchParams.set("client_secret", status.secrets.instagramAppSecret);
      longUrl.searchParams.set("fb_exchange_token", tokenData.access_token);
      const longRes = await fetch(longUrl.toString());
      const longData = await longRes.json();
      if (longRes.ok && longData.access_token) {
        finalToken = longData.access_token;
      }
    } catch {}

    // 3. Find Facebook Page linked to Instagram Business Account
    const pagesRes = await fetch(
      `https://graph.facebook.com/v20.0/me/accounts?fields=id,name,instagram_business_account{id,username,name}&access_token=${encodeURIComponent(finalToken)}`
    );
    const pagesData = await pagesRes.json();

    const pageWithIg = (pagesData.data || []).find((p: any) => p.instagram_business_account?.id);
    if (!pageWithIg) {
      return NextResponse.redirect(
        `${origin}/admin/social?oauthError=${encodeURIComponent(
          "No Instagram Business/Creator account linked to your Facebook Page was found. Please link your Instagram account to a Facebook Page in Instagram Settings first."
        )}`
      );
    }

    const igAccount = pageWithIg.instagram_business_account;
    const igUserId = igAccount.id;
    const igUsername = igAccount.username || "avnivoofficialindia";
    const igName = igAccount.name || "AVNIVO Official India";

    await saveSocialSettings({
      instagramAccessToken: finalToken,
      instagramUserId: igUserId,
      instagramUsername: igUsername,
    });

    await updateChannelRow("INSTAGRAM", {
      accountHandle: `@${igUsername.replace(/^@/, "")}`,
      accountName: igName,
      profileUrl: `https://www.instagram.com/${igUsername.replace(/^@/, "")}`,
      isConnected: true,
      authStatus: "CLOUD_OAUTH_CONNECTED",
    });

    await logSecurityAudit("INSTAGRAM_OAUTH_CONNECTED", user.email, {
      igUserId,
      igUsername,
    });

    const res = NextResponse.redirect(`${origin}/admin/social?oauthSuccess=instagram`);
    res.cookies.delete("avnivo_ig_oauth_state");
    return res;
  } catch (err: any) {
    return NextResponse.redirect(
      `${origin}/admin/social?oauthError=${encodeURIComponent(err.message || "Instagram OAuth failed")}`
    );
  }
}
