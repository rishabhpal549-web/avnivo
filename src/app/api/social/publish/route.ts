import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import {
  getCloudSocialStatus,
  logSecurityAudit,
  saveSocialSettings,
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

async function refreshYouTubeAccessToken(
  clientId: string,
  clientSecret: string,
  refreshToken: string
): Promise<string | null> {
  if (!clientId || !clientSecret || !refreshToken) return null;
  const res = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      client_id: clientId,
      client_secret: clientSecret,
      refresh_token: refreshToken,
      grant_type: "refresh_token",
    }),
  });
  if (!res.ok) return null;
  const data = await res.json();
  if (data.access_token) {
    await saveSocialSettings({ youtubeAccessToken: data.access_token });
    return data.access_token;
  }
  return null;
}

export async function POST(req: NextRequest) {
  try {
    // 1. Strict Owner Authentication
    const user = await getCurrentUser();
    if (!user || user.role !== "ADMIN") {
      return NextResponse.json(
        { error: "Unauthorized. Only website Owner can publish social posts." },
        { status: 403 }
      );
    }

    const body = await req.json();
    const {
      postId,
      platform,
      title,
      caption,
      hashtags,
      mediaUrl,
      mediaType = "IMAGE",
      privacyStatus = "public",
      ownerPermissionGranted,
    } = body;

    // 2. Strict Explicit Owner Permission Guard
    if (ownerPermissionGranted !== true) {
      return NextResponse.json(
        {
          error:
            "Explicit Owner permission confirmation is required before publishing to your social account.",
        },
        { status: 400 }
      );
    }

    const cloud = await getCloudSocialStatus();

    // 3. Master Pause Lock Guard
    if (cloud.socialPublishPaused) {
      return NextResponse.json(
        {
          error:
            "Publishing is currently PAUSED by the Owner Master Lock. Turn off Pause Lock in Social Hub to publish.",
        },
        { status: 403 }
      );
    }

    const targetPlatform = String(platform || "").toUpperCase();
    const fullCaption = [caption, hashtags].filter(Boolean).join("\n\n").trim();

    if (!mediaUrl || !String(mediaUrl).trim()) {
      return NextResponse.json(
        { error: "A public image or video URL is required to publish." },
        { status: 400 }
      );
    }

    let publishedUrl = "";
    const nowIso = new Date().toISOString();

    if (targetPlatform === "INSTAGRAM") {
      if (!cloud.instagram.oauthConnected) {
        return NextResponse.json(
          { error: "Instagram Cloud OAuth is not connected yet. Connect Instagram first." },
          { status: 400 }
        );
      }

      const igUserId = cloud.secrets.instagramUserId;
      const igToken = cloud.secrets.instagramAccessToken;
      const isVideo = mediaType === "VIDEO";

      // Step A: Create media container
      const createParams = new URLSearchParams({
        access_token: igToken,
        caption: fullCaption,
      });
      if (isVideo) {
        createParams.set("media_type", "REELS");
        createParams.set("video_url", mediaUrl.trim());
      } else {
        createParams.set("image_url", mediaUrl.trim());
      }

      const containerRes = await fetch(
        `https://graph.facebook.com/v20.0/${encodeURIComponent(igUserId)}/media`,
        {
          method: "POST",
          body: createParams,
        }
      );
      const containerData = await containerRes.json();
      if (!containerRes.ok || !containerData.id) {
        return NextResponse.json(
          {
            error:
              containerData?.error?.message ||
              "Instagram refused media container creation. Ensure the URL is publicly accessible.",
          },
          { status: 502 }
        );
      }

      // If video, poll container status briefly
      if (isVideo) {
        for (let attempt = 0; attempt < 6; attempt++) {
          await new Promise((r) => setTimeout(r, 2500));
          const stRes = await fetch(
            `https://graph.facebook.com/v20.0/${containerData.id}?fields=status_code&access_token=${encodeURIComponent(igToken)}`
          );
          const stData = await stRes.json();
          if (stData.status_code === "FINISHED") break;
          if (stData.status_code === "ERROR") {
            return NextResponse.json(
              { error: "Instagram video processing failed." },
              { status: 502 }
            );
          }
        }
      }

      // Step B: Publish container
      const pubRes = await fetch(
        `https://graph.facebook.com/v20.0/${encodeURIComponent(igUserId)}/media_publish`,
        {
          method: "POST",
          body: new URLSearchParams({
            creation_id: containerData.id,
            access_token: igToken,
          }),
        }
      );
      const pubData = await pubRes.json();
      if (!pubRes.ok || !pubData.id) {
        return NextResponse.json(
          { error: pubData?.error?.message || "Failed to publish Instagram media." },
          { status: 502 }
        );
      }

      // Fetch permalink
      publishedUrl = `https://www.instagram.com/${(cloud.instagram.username || "avnivoofficialindia").replace(/^@/, "")}/`;
      try {
        const permRes = await fetch(
          `https://graph.facebook.com/v20.0/${pubData.id}?fields=permalink&access_token=${encodeURIComponent(igToken)}`
        );
        if (permRes.ok) {
          const permData = await permRes.json();
          if (permData.permalink) publishedUrl = permData.permalink;
        }
      } catch {}
    } else if (targetPlatform === "YOUTUBE") {
      if (!cloud.youtube.oauthConnected) {
        return NextResponse.json(
          { error: "YouTube Cloud OAuth is not connected yet. Connect YouTube first." },
          { status: 400 }
        );
      }

      let accessToken = cloud.secrets.youtubeAccessToken;
      if (cloud.secrets.youtubeRefreshToken) {
        const refreshed = await refreshYouTubeAccessToken(
          cloud.secrets.youtubeClientId,
          cloud.secrets.youtubeClientSecret,
          cloud.secrets.youtubeRefreshToken
        );
        if (refreshed) accessToken = refreshed;
      }

      // Fetch video file bytes from public cloud URL
      const videoFetch = await fetch(mediaUrl.trim());
      if (!videoFetch.ok) {
        return NextResponse.json(
          { error: "Could not download the uploaded video URL for YouTube upload." },
          { status: 400 }
        );
      }
      const videoArrayBuffer = await videoFetch.arrayBuffer();
      const videoContentType = videoFetch.headers.get("content-type") || "video/mp4";

      const safeTitle = String(title || caption || "AVNIVO Product Showcase")
        .trim()
        .slice(0, 95);
      const safePrivacy = ["public", "unlisted", "private"].includes(privacyStatus)
        ? privacyStatus
        : "public";

      // Step A: Initiate YouTube Resumable Upload
      const initRes = await fetch(
        "https://www.googleapis.com/upload/youtube/v3/videos?uploadType=resumable&part=snippet,status",
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${accessToken}`,
            "Content-Type": "application/json; charset=UTF-8",
            "X-Upload-Content-Length": String(videoArrayBuffer.byteLength),
            "X-Upload-Content-Type": videoContentType,
          },
          body: JSON.stringify({
            snippet: {
              title: safeTitle,
              description: fullCaption,
              categoryId: "22",
            },
            status: {
              privacyStatus: safePrivacy,
              selfDeclaredMadeForKids: false,
            },
          }),
        }
      );

      if (!initRes.ok) {
        const errJson = await initRes.json().catch(() => ({}));
        return NextResponse.json(
          {
            error:
              errJson?.error?.message ||
              "YouTube rejected upload initialization. Please reconnect YouTube OAuth.",
          },
          { status: 502 }
        );
      }

      const uploadLocation = initRes.headers.get("location");
      if (!uploadLocation) {
        return NextResponse.json(
          { error: "Missing upload location from YouTube API." },
          { status: 502 }
        );
      }

      // Step B: Upload Video Bytes
      const uploadRes = await fetch(uploadLocation, {
        method: "PUT",
        headers: {
          "Content-Type": videoContentType,
        },
        body: Buffer.from(videoArrayBuffer),
      });

      const uploadData = await uploadRes.json().catch(() => ({}));
      if (!uploadRes.ok || !uploadData.id) {
        return NextResponse.json(
          {
            error:
              uploadData?.error?.message ||
              "Failed uploading video bytes to YouTube.",
          },
          { status: 502 }
        );
      }

      publishedUrl = `https://www.youtube.com/watch?v=${uploadData.id}`;
    } else {
      return NextResponse.json(
        { error: "Direct cloud publishing currently supports INSTAGRAM and YOUTUBE." },
        { status: 400 }
      );
    }

    // Record / update SocialMediaPost
    if (postId) {
      await fetch(`${SUPABASE_URL}/rest/v1/SocialMediaPost?id=eq.${encodeURIComponent(postId)}`, {
        method: "PATCH",
        headers: getHeaders(),
        body: JSON.stringify({
          status: "PUBLISHED",
          publishedUrl,
          updatedAt: nowIso,
        }),
      });
    } else {
      await fetch(`${SUPABASE_URL}/rest/v1/SocialMediaPost`, {
        method: "POST",
        headers: getHeaders(),
        body: JSON.stringify({
          id: `post_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
          platform: targetPlatform,
          caption: String(caption || "").trim(),
          hashtags: hashtags ? String(hashtags).trim() : null,
          mediaUrl: mediaUrl.trim(),
          mediaType: mediaType === "VIDEO" ? "VIDEO" : "IMAGE",
          status: "PUBLISHED",
          publishedUrl,
          createdAt: nowIso,
          updatedAt: nowIso,
        }),
      });
    }

    await logSecurityAudit(`CLOUD_PUBLISH_${targetPlatform}`, user.email, {
      platform: targetPlatform,
      publishedUrl,
      ownerPermissionGranted: true,
    });

    return NextResponse.json({
      success: true,
      publishedUrl,
      platform: targetPlatform,
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || "Cloud publish failed" }, { status: 500 });
  }
}
