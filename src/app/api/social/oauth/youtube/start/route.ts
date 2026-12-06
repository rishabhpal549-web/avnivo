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

  if (!status.secrets.youtubeClientId || !status.secrets.youtubeClientSecret) {
    return NextResponse.redirect(
      `${origin}/admin/social?oauthError=${encodeURIComponent(
        "Please save your Google Cloud Client ID and Client Secret first before connecting YouTube."
      )}`
    );
  }

  const state = crypto.randomBytes(24).toString("hex");
  const redirectUri = `${origin}/api/social/oauth/youtube/callback`;

  const authUrl = new URL("https://accounts.google.com/o/oauth2/v2/auth");
  authUrl.searchParams.set("client_id", status.secrets.youtubeClientId);
  authUrl.searchParams.set("redirect_uri", redirectUri);
  authUrl.searchParams.set("response_type", "code");
  authUrl.searchParams.set(
    "scope",
    "https://www.googleapis.com/auth/youtube.upload https://www.googleapis.com/auth/youtube.readonly"
  );
  authUrl.searchParams.set("access_type", "offline");
  authUrl.searchParams.set("prompt", "consent");
  authUrl.searchParams.set("state", state);

  const response = NextResponse.redirect(authUrl.toString());
  response.cookies.set("avnivo_yt_oauth_state", state, {
    httpOnly: true,
    sameSite: "lax",
    secure: origin.startsWith("https://"),
    maxAge: 600,
    path: "/",
  });
  return response;
}
