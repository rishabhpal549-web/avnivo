import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import { getCurrentUser } from "@/lib/auth";
import { getCloudSocialStatus, getPublicSiteOrigin } from "@/lib/socialCloud";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user || user.role !== "ADMIN") {
    return NextResponse.json({ error: "Unauthorized. Admin login required." }, { status: 403 });
  }

  const status = await getCloudSocialStatus();
  const origin = getPublicSiteOrigin(req.url);

  if (!status.secrets.instagramAppId || !status.secrets.instagramAppSecret) {
    return NextResponse.redirect(
      `${origin}/admin/social?oauthError=${encodeURIComponent(
        "Please save your Meta App ID and App Secret first before connecting Instagram."
      )}`
    );
  }

  const state = crypto.randomBytes(24).toString("hex");
  const redirectUri = `${origin}/api/social/oauth/instagram/callback`;

  const authUrl = new URL("https://www.facebook.com/v20.0/dialog/oauth");
  authUrl.searchParams.set("client_id", status.secrets.instagramAppId);
  authUrl.searchParams.set("redirect_uri", redirectUri);
  authUrl.searchParams.set(
    "scope",
    "instagram_basic,instagram_content_publish,pages_show_list,pages_read_engagement"
  );
  authUrl.searchParams.set("response_type", "code");
  authUrl.searchParams.set("state", state);

  const response = NextResponse.redirect(authUrl.toString());
  response.cookies.set("avnivo_ig_oauth_state", state, {
    httpOnly: true,
    sameSite: "lax",
    secure: origin.startsWith("https://"),
    maxAge: 600,
    path: "/",
  });
  return response;
}
