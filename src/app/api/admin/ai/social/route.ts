import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import {
  deleteSocialSettings,
  getCloudSocialStatus,
  logSecurityAudit,
  saveSocialSettings,
  updateChannelRow,
} from "@/lib/socialCloud";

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
  try {
    const user = await getCurrentUser();
    if (!user || user.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const [channelsRes, postsRes, cloudStatus] = await Promise.all([
      fetch(`${SUPABASE_URL}/rest/v1/SocialChannelAccount?select=*&order=createdAt.asc`, {
        headers: getHeaders(),
        cache: "no-store",
      }),
      fetch(`${SUPABASE_URL}/rest/v1/SocialMediaPost?select=*&order=createdAt.desc&limit=25`, {
        headers: getHeaders(),
        cache: "no-store",
      }),
      getCloudSocialStatus(),
    ]);

    const channels = channelsRes.ok ? await channelsRes.json() : [];
    const recentPosts = postsRes.ok ? await postsRes.json() : [];

    return NextResponse.json({
      channels,
      recentPosts,
      cloud: {
        socialPublishPaused: cloudStatus.socialPublishPaused,
        youtube: cloudStatus.youtube,
        instagram: cloudStatus.instagram,
      },
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user || user.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized. Owner only." }, { status: 401 });
    }

    const body = await req.json();
    const { action } = body;

    if (action === "UPDATE_CHANNEL") {
      const { platform, accountHandle, accountName, profileUrl, isConnected } = body;
      if (!platform) {
        return NextResponse.json({ error: "Platform is required" }, { status: 400 });
      }

      await updateChannelRow(platform, {
        accountHandle,
        accountName,
        profileUrl,
        isConnected: isConnected !== undefined ? Boolean(isConnected) : true,
        authStatus: isConnected ? "CONNECTED" : "NOT_CONFIGURED",
      });

      await logSecurityAudit(`UPDATE_CHANNEL: ${platform}`, user.email, {
        platform,
        accountHandle,
        isConnected,
      });

      return NextResponse.json({ success: true });
    }

    if (action === "SAVE_OAUTH_CREDENTIALS") {
      const { platform, clientId, clientSecret } = body;
      const updates: Record<string, string> = {};

      if (platform === "YOUTUBE") {
        if (clientId !== undefined) updates.youtubeClientId = String(clientId).trim();
        if (clientSecret && String(clientSecret).trim()) {
          updates.youtubeClientSecret = String(clientSecret).trim();
        }
      } else if (platform === "INSTAGRAM") {
        if (clientId !== undefined) updates.instagramAppId = String(clientId).trim();
        if (clientSecret && String(clientSecret).trim()) {
          updates.instagramAppSecret = String(clientSecret).trim();
        }
      } else {
        return NextResponse.json({ error: "Unsupported platform" }, { status: 400 });
      }

      if (Object.keys(updates).length > 0) {
        await saveSocialSettings(updates);
        await logSecurityAudit(`SAVE_OAUTH_CREDENTIALS: ${platform}`, user.email, {
          platform,
          updatedKeys: Object.keys(updates).map((k) => (k.includes("Secret") ? "***" : k)),
        });
      }

      return NextResponse.json({ success: true });
    }

    if (action === "DISCONNECT_CLOUD") {
      const { platform } = body;
      if (platform === "YOUTUBE") {
        await deleteSocialSettings([
          "youtubeAccessToken",
          "youtubeRefreshToken",
          "youtubeChannelTitle",
        ]);
        await updateChannelRow("YOUTUBE", { authStatus: "PROFILE_LINK_ONLY" });
      } else if (platform === "INSTAGRAM") {
        await deleteSocialSettings([
          "instagramAccessToken",
          "instagramUserId",
          "instagramUsername",
        ]);
        await updateChannelRow("INSTAGRAM", { authStatus: "PROFILE_LINK_ONLY" });
      } else {
        return NextResponse.json({ error: "Invalid platform" }, { status: 400 });
      }

      await logSecurityAudit(`DISCONNECT_CLOUD: ${platform}`, user.email, { platform });
      return NextResponse.json({ success: true });
    }

    if (action === "TOGGLE_PUBLISH_PAUSE") {
      const paused = Boolean(body.paused);
      await saveSocialSettings({ socialPublishPaused: paused ? "true" : "false" });
      await logSecurityAudit(
        paused ? "SOCIAL_PUBLISH_PAUSED" : "SOCIAL_PUBLISH_RESUMED",
        user.email,
        { paused }
      );
      return NextResponse.json({ success: true, paused });
    }

    if (action === "SAVE_DRAFT") {
      const { platform, caption, hashtags, mediaUrl, mediaType } = body;
      if (!platform || !caption) {
        return NextResponse.json({ error: "Platform and caption are required." }, { status: 400 });
      }
      const nowIso = new Date().toISOString();
      const postPayload = {
        id: `post_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        platform,
        caption: String(caption).trim(),
        hashtags: hashtags ? String(hashtags).trim() : null,
        mediaUrl: mediaUrl ? String(mediaUrl).trim() : null,
        mediaType: mediaType === "VIDEO" ? "VIDEO" : "IMAGE",
        status: "DRAFT",
        createdAt: nowIso,
        updatedAt: nowIso,
      };

      const res = await fetch(`${SUPABASE_URL}/rest/v1/SocialMediaPost`, {
        method: "POST",
        headers: getHeaders(),
        body: JSON.stringify(postPayload),
      });

      if (!res.ok) {
        return NextResponse.json({ error: "Failed to save draft post." }, { status: 500 });
      }

      const [saved] = await res.json();
      return NextResponse.json({ success: true, post: saved });
    }

    if (action === "DELETE_POST") {
      const { postId } = body;
      if (!postId) {
        return NextResponse.json({ error: "Post ID is required." }, { status: 400 });
      }
      await fetch(`${SUPABASE_URL}/rest/v1/SocialMediaPost?id=eq.${encodeURIComponent(postId)}`, {
        method: "DELETE",
        headers: getHeaders(),
      });
      return NextResponse.json({ success: true });
    }

    return NextResponse.json({ error: "Invalid action" }, { status: 400 });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
