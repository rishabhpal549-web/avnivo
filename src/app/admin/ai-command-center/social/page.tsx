"use client";

import React, { useState, useEffect, Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  Share2,
  Sparkles,
  ArrowLeft,
  CheckCircle2,
  ExternalLink,
  RefreshCw,
  Send,
  Sliders,
  AlertCircle,
  Instagram,
  Youtube,
  Lock,
  Unlock,
  KeyRound,
  Copy,
  Check,
  ShieldCheck,
  Trash2,
  FilePlus2,
  Unlink,
} from "lucide-react";

interface SocialChannel {
  id: string;
  platform: string;
  accountName?: string;
  accountHandle?: string;
  profileUrl?: string;
  isConnected: boolean;
  authStatus: string;
}

interface CloudStatus {
  socialPublishPaused: boolean;
  youtube: {
    clientId: string;
    hasClientSecret: boolean;
    oauthConnected: boolean;
    channelTitle: string;
  };
  instagram: {
    appId: string;
    hasAppSecret: boolean;
    oauthConnected: boolean;
    userId: string;
    username: string;
  };
}

const PLATFORM_CONFIG: Record<string, {
  displayName: string;
  tagline: string;
  themeColor: string;
  badgeColor: string;
  registrationUrl: string;
  suggestedHandle: string;
  suggestedName: string;
  iconText: string;
  bestFormat: string;
}> = {
  INSTAGRAM: {
    displayName: "Instagram Business",
    tagline: "Reels & Product Photos",
    themeColor: "from-pink-600 to-purple-600",
    badgeColor: "bg-pink-100 text-pink-800 border-pink-300",
    registrationUrl: "https://www.instagram.com/accounts/emailsignup/",
    suggestedHandle: "@avnivoofficialindia",
    suggestedName: "AVNIVO Official India",
    iconText: "📸",
    bestFormat: "9:16 Vertical Reels & Square 1:1 Product Posts",
  },
  FACEBOOK: {
    displayName: "Facebook Page",
    tagline: "Promotions & Ads",
    themeColor: "from-blue-600 to-blue-800",
    badgeColor: "bg-blue-100 text-blue-800 border-blue-300",
    registrationUrl: "https://www.facebook.com/pages/create/",
    suggestedHandle: "AVNIVO",
    suggestedName: "AVNIVO Smart Shopping",
    iconText: "👥",
    bestFormat: "16:9 Landscape & Feed Carousel Posts",
  },
  YOUTUBE: {
    displayName: "YouTube Channel",
    tagline: "Product Videos & Shorts",
    themeColor: "from-red-600 to-red-700",
    badgeColor: "bg-red-100 text-red-800 border-red-300",
    registrationUrl: "https://www.youtube.com/create_channel",
    suggestedHandle: "@AVNIVOOfficialindia",
    suggestedName: "AVNIVO Official India",
    iconText: "▶️",
    bestFormat: "YouTube Shorts (<60s) & Long-form Reviews",
  },
  WHATSAPP: {
    displayName: "WhatsApp Business",
    tagline: "Customer Enquiries & Direct Deals",
    themeColor: "from-emerald-600 to-teal-700",
    badgeColor: "bg-emerald-100 text-emerald-800 border-emerald-300",
    registrationUrl: "https://www.whatsapp.com/business/",
    suggestedHandle: "+91 9519572366",
    suggestedName: "AVNIVO Customer Desk",
    iconText: "💬",
    bestFormat: "Direct 1-on-1 Support & Broadcast Catalogs",
  },
  PINTEREST: {
    displayName: "Pinterest Business",
    tagline: "Home & Kitchen Ideas",
    themeColor: "from-red-500 to-rose-600",
    badgeColor: "bg-rose-100 text-rose-800 border-rose-300",
    registrationUrl: "https://www.pinterest.com/business/create/",
    suggestedHandle: "avnivoofficialindia",
    suggestedName: "AVNIVO Home & Kitchen Ideas",
    iconText: "📌",
    bestFormat: "2:3 Vertical Pins & Visual Idea Boards",
  },
  X: {
    displayName: "X (Twitter)",
    tagline: "Brand Updates & Flash Alerts",
    themeColor: "from-gray-900 to-black",
    badgeColor: "bg-gray-100 text-gray-800 border-gray-300",
    registrationUrl: "https://x.com/i/flow/signup",
    suggestedHandle: "@avnivo",
    suggestedName: "AVNIVO",
    iconText: "𝕏",
    bestFormat: "Threads & Short Updates with Product Links",
  },
  LINKEDIN: {
    displayName: "LinkedIn Company Page",
    tagline: "Company Identity & Hiring",
    themeColor: "from-blue-700 to-cyan-800",
    badgeColor: "bg-cyan-100 text-cyan-800 border-cyan-300",
    registrationUrl: "https://www.linkedin.com/company/setup/new/",
    suggestedHandle: "avnivo",
    suggestedName: "AVNIVO Technologies India",
    iconText: "💼",
    bestFormat: "B2B Announcements & Retail Tech Innovations",
  },
  TELEGRAM: {
    displayName: "Telegram Channel",
    tagline: "Offers & Loot Deals Broadcast",
    themeColor: "from-sky-500 to-blue-600",
    badgeColor: "bg-sky-100 text-sky-800 border-sky-300",
    registrationUrl: "https://telegram.org/",
    suggestedHandle: "@avnivo",
    suggestedName: "AVNIVO Deals & Offers",
    iconText: "✈️",
    bestFormat: "Instant Loot Deals Push with Direct Affiliate Links",
  },
  THREADS: {
    displayName: "Threads",
    tagline: "Brand Awareness & Daily Conversations",
    themeColor: "from-stone-900 to-black",
    badgeColor: "bg-stone-100 text-stone-800 border-stone-300",
    registrationUrl: "https://www.threads.net/",
    suggestedHandle: "@avnivo",
    suggestedName: "AVNIVO Official",
    iconText: "🧵",
    bestFormat: "Bite-sized shopping tips & interactive questions",
  },
  GOOGLE_BUSINESS: {
    displayName: "Google Business Profile",
    tagline: "Local Search & Verified Business",
    themeColor: "from-amber-600 to-blue-600",
    badgeColor: "bg-amber-100 text-amber-800 border-amber-300",
    registrationUrl: "https://business.google.com/",
    suggestedHandle: "AVNIVO Profile",
    suggestedName: "AVNIVO Technologies India",
    iconText: "🏪",
    bestFormat: "Local store info, verified website link & Google reviews",
  },
};

function SocialMediaHubContent() {
  const searchParams = useSearchParams();
  const [channels, setChannels] = useState<SocialChannel[]>([]);
  const [recentPosts, setRecentPosts] = useState<any[]>([]);
  const [products, setProducts] = useState<any[]>([]);
  const [cloud, setCloud] = useState<CloudStatus | null>(null);
  const [loading, setLoading] = useState(true);

  const [notice, setNotice] = useState<string | null>(null);
  const [errorNotice, setErrorNotice] = useState<string | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  // Credential setup state
  const [showYtSetup, setShowYtSetup] = useState(false);
  const [ytClientId, setYtClientId] = useState("");
  const [ytClientSecret, setYtClientSecret] = useState("");
  const [showIgSetup, setShowIgSetup] = useState(false);
  const [igAppId, setIgAppId] = useState("");
  const [igAppSecret, setIgAppSecret] = useState("");
  const [savingCreds, setSavingCreds] = useState(false);

  // Manual Permission-Gated Publisher Modal
  const [showComposer, setShowComposer] = useState(false);
  const [pubPlatform, setPubPlatform] = useState<"INSTAGRAM" | "YOUTUBE">("INSTAGRAM");
  const [pubMediaType, setPubMediaType] = useState<"IMAGE" | "VIDEO">("IMAGE");
  const [pubMediaUrl, setPubMediaUrl] = useState("");
  const [pubTitle, setPubTitle] = useState("");
  const [pubCaption, setPubCaption] = useState("");
  const [pubHashtags, setPubHashtags] = useState("#avnivo #india #deals #smartshopping");
  const [pubPrivacy, setPubPrivacy] = useState<"public" | "unlisted" | "private">("public");
  const [permissionChecked, setPermissionChecked] = useState(false);
  const [publishing, setPublishing] = useState(false);

  // Channel Edit Modal
  const [editingChannel, setEditingChannel] = useState<SocialChannel | null>(null);
  const [editForm, setEditForm] = useState({
    accountHandle: "",
    accountName: "",
    profileUrl: "",
    isConnected: false,
  });

  const [draftingPlatform, setDraftingPlatform] = useState<string | null>(null);

  const fetchAll = async () => {
    setLoading(true);
    try {
      const [socialRes, prodRes] = await Promise.all([
        fetch("/api/admin/ai/social"),
        fetch("/api/admin/products"),
      ]);
      const socialData = await socialRes.json();
      if (socialData.channels) setChannels(socialData.channels);
      if (socialData.recentPosts) setRecentPosts(socialData.recentPosts);
      if (socialData.cloud) {
        setCloud(socialData.cloud);
        setYtClientId(socialData.cloud.youtube?.clientId || "");
        setIgAppId(socialData.cloud.instagram?.appId || "");
      }
      if (prodRes.ok) {
        const pData = await prodRes.json();
        if (pData.products) setProducts(pData.products);
      }
    } catch (e) {
      console.error("Failed to load social hub", e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAll();
    const ok = searchParams.get("oauthSuccess");
    const err = searchParams.get("oauthError");
    if (ok === "youtube") {
      setNotice("YouTube Channel connected via Google Cloud OAuth! Nothing will post without your manual approval.");
    } else if (ok === "instagram") {
      setNotice("Instagram Business account connected via Meta Cloud OAuth! Nothing will post without your manual approval.");
    }
    if (err) {
      setErrorNotice(err);
    }
  }, [searchParams]);

  const handleCopy = (val: string, key: string) => {
    navigator.clipboard.writeText(val);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 1800);
  };

  const handleSaveOauthCreds = async (platform: "YOUTUBE" | "INSTAGRAM") => {
    setSavingCreds(true);
    setErrorNotice(null);
    setNotice(null);
    try {
      const res = await fetch("/api/admin/ai/social", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "SAVE_OAUTH_CREDENTIALS",
          platform,
          clientId: platform === "YOUTUBE" ? ytClientId : igAppId,
          clientSecret: platform === "YOUTUBE" ? ytClientSecret : igAppSecret,
        }),
      });
      const data = await res.json();
      if (res.ok) {
        setNotice(`${platform} Cloud App Credentials saved! Now click "Connect via Official Login".`);
        if (platform === "YOUTUBE") {
          setYtClientSecret("");
          setShowYtSetup(false);
        } else {
          setIgAppSecret("");
          setShowIgSetup(false);
        }
        fetchAll();
      } else {
        setErrorNotice(data.error || "Failed to save credentials.");
      }
    } catch {
      setErrorNotice("Network error saving credentials.");
    } finally {
      setSavingCreds(false);
    }
  };

  const handleDisconnectCloud = async (platform: "YOUTUBE" | "INSTAGRAM") => {
    if (!confirm(`Disconnect ${platform} Cloud OAuth token? You can reconnect anytime.`)) return;
    try {
      const res = await fetch("/api/admin/ai/social", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "DISCONNECT_CLOUD", platform }),
      });
      if (res.ok) {
        setNotice(`${platform} Cloud OAuth disconnected.`);
        fetchAll();
      }
    } catch {
      setErrorNotice("Failed to disconnect cloud access.");
    }
  };

  const handleTogglePauseLock = async () => {
    const nextPaused = !cloud?.socialPublishPaused;
    try {
      const res = await fetch("/api/admin/ai/social", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "TOGGLE_PUBLISH_PAUSE", paused: nextPaused }),
      });
      if (res.ok) {
        setNotice(
          nextPaused
            ? "Master Pause Lock ENABLED: All publishing is completely blocked."
            : "Master Pause Lock OFF: Manual Owner-Approved publishing is ready."
        );
        fetchAll();
      }
    } catch {
      setErrorNotice("Failed to toggle pause lock.");
    }
  };

  const handleSelectProductPreset = (prodId: string) => {
    const p = products.find((item) => item.id === prodId);
    if (!p) return;
    let firstImg = "";
    try {
      const imgs = JSON.parse(p.images);
      firstImg = imgs[0] || "";
    } catch {}
    let firstVideo = "";
    if (p.videoUrl) {
      if (String(p.videoUrl).startsWith("[")) {
        try {
          const vids = JSON.parse(p.videoUrl);
          firstVideo = vids[0] || "";
        } catch {}
      } else {
        firstVideo = p.videoUrl;
      }
    }

    setPubTitle(p.name);
    setPubCaption(
      `${p.name}\n\nOffer Price: ₹${p.indicativePrice} (MRP ₹${p.originalPrice})\nShop now on https://www.avnivo.in/product/${p.slug}`
    );
    if (pubPlatform === "YOUTUBE" && firstVideo) {
      setPubMediaType("VIDEO");
      setPubMediaUrl(firstVideo);
    } else if (firstVideo && pubMediaType === "VIDEO") {
      setPubMediaUrl(firstVideo);
    } else if (firstImg) {
      setPubMediaType("IMAGE");
      setPubMediaUrl(firstImg);
    }
  };

  const handleSaveDraftPost = async () => {
    setErrorNotice(null);
    setPublishing(true);
    try {
      const res = await fetch("/api/admin/ai/social", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "SAVE_DRAFT",
          platform: pubPlatform,
          caption: pubCaption,
          hashtags: pubHashtags,
          mediaUrl: pubMediaUrl,
          mediaType: pubMediaType,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to save draft.");
      setShowComposer(false);
      setNotice(`Saved as DRAFT only (${pubPlatform}). Nothing was published.`);
      fetchAll();
    } catch (err: any) {
      setErrorNotice(err.message);
    } finally {
      setPublishing(false);
    }
  };

  const handleManualApproveAndPublish = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorNotice(null);
    if (!permissionChecked) {
      setErrorNotice("Please tick the explicit permission checkbox first.");
      return;
    }

    setPublishing(true);
    try {
      const res = await fetch("/api/social/publish", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          platform: pubPlatform,
          title: pubTitle,
          caption: pubCaption,
          hashtags: pubHashtags,
          mediaUrl: pubMediaUrl,
          mediaType: pubPlatform === "YOUTUBE" ? "VIDEO" : pubMediaType,
          privacyStatus: pubPrivacy,
          ownerPermissionGranted: true,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Publish failed.");
      setShowComposer(false);
      setPermissionChecked(false);
      setNotice(`Published to ${pubPlatform} with your permission! Link: ${data.publishedUrl}`);
      fetchAll();
    } catch (err: any) {
      setErrorNotice(err.message);
    } finally {
      setPublishing(false);
    }
  };

  const handleDraftPostForPlatform = async (platform: string) => {
    setDraftingPlatform(platform);
    setNotice(null);
    try {
      const res = await fetch("/api/admin/ai/execute", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          actionType: "GENERATE_SOCIAL_POST",
          platform,
          productSlug: products[0]?.slug || "360-rotating-kitchen-faucet-extender",
        }),
      });
      const data = await res.json();
      if (data.success) {
        setNotice(`AI created a DRAFT post for ${platform} in Approval Center (not published).`);
      } else {
        setErrorNotice(data.error || "Failed to generate draft post.");
      }
    } catch {
      setErrorNotice("Error contacting AI Manager.");
    } finally {
      setDraftingPlatform(null);
    }
  };

  const handleSaveChannel = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingChannel) return;
    try {
      const res = await fetch("/api/admin/ai/social", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "UPDATE_CHANNEL",
          platform: editingChannel.platform,
          ...editForm,
        }),
      });
      if (res.ok) {
        setEditingChannel(null);
        fetchAll();
      }
    } catch {
      setErrorNotice("Error saving channel details");
    }
  };

  const ytRedirectUri = "https://www.avnivo.in/api/social/oauth/youtube/callback";
  const igRedirectUri = "https://www.avnivo.in/api/social/oauth/instagram/callback";

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="bg-gradient-to-r from-[#101B35] to-[#1E293B] text-white p-6 rounded-3xl shadow-xl border border-blue-900 space-y-4">
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-emerald-500/20 border border-emerald-400/40 rounded-full text-[11px] font-bold uppercase tracking-wider text-emerald-300 mb-2">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>100% Owner Permission Lock Active</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black font-display tracking-tight text-white">
              Cloud Social Connect: Instagram &amp; YouTube
            </h1>
            <p className="text-xs text-gray-300 mt-1 max-w-2xl">
              Connect your official accounts via Google &amp; Meta Cloud OAuth. <strong>Nothing ever posts automatically</strong> — every post or video waits for your explicit click &amp; permission checkbox.
            </p>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <button
              type="button"
              onClick={handleTogglePauseLock}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 border transition-all ${
                cloud?.socialPublishPaused
                  ? "bg-red-600 text-white border-red-500"
                  : "bg-white/10 hover:bg-white/20 text-white border-white/20"
              }`}
            >
              {cloud?.socialPublishPaused ? <Lock className="w-3.5 h-3.5" /> : <Unlock className="w-3.5 h-3.5 text-emerald-400" />}
              <span>{cloud?.socialPublishPaused ? "Publishing PAUSED (Locked)" : "Pause Lock: Ready"}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setPermissionChecked(false);
                setShowComposer(true);
              }}
              className="px-4 py-2 bg-secondary hover:bg-secondary-dark text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-md"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Create / Publish Post</span>
            </button>

            <Link
              href="/admin/ai-command-center"
              className="px-3.5 py-2 bg-white/10 hover:bg-white/20 text-white rounded-xl text-xs font-bold flex items-center gap-1.5"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Hub</span>
            </Link>
          </div>
        </div>

        {notice && (
          <div className="p-3 bg-emerald-500/20 border border-emerald-400/40 rounded-xl text-xs text-emerald-200 flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>{notice}</span>
          </div>
        )}

        {errorNotice && (
          <div className="p-3 bg-red-500/20 border border-red-400/40 rounded-xl text-xs text-red-200 flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-red-300 shrink-0" />
            <span>{errorNotice}</span>
          </div>
        )}
      </div>

      {/* YOUTUBE & INSTAGRAM CLOUD OAUTH CONNECT CARDS */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* 1. YouTube Cloud Connect */}
        <div className="bg-white rounded-3xl border border-gray-200 p-5 sm:p-6 shadow-sm space-y-4">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-2xl bg-red-600 text-white flex items-center justify-center shadow-sm">
                <Youtube className="w-6 h-6" />
              </div>
              <div>
                <h2 className="text-base font-black text-primary font-display">
                  YouTube Cloud Connect
                </h2>
                <p className="text-xs text-gray-500">
                  {cloud?.youtube.channelTitle || "@AVNIVOOfficialindia"} • Google OAuth 2.0
                </p>
              </div>
            </div>
            <span
              className={`px-2.5 py-1 rounded-full text-[10px] font-black uppercase border ${
                cloud?.youtube.oauthConnected
                  ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                  : "bg-amber-50 text-amber-800 border-amber-200"
              }`}
            >
              {cloud?.youtube.oauthConnected ? "Cloud Connected" : "Auth Needed"}
            </span>
          </div>

          <div className="bg-surface rounded-2xl p-3.5 text-xs space-y-2 border border-gray-100">
            <div className="flex justify-between">
              <span className="text-gray-500">Google Client ID:</span>
              <span className="font-mono font-bold text-primary">
                {cloud?.youtube.clientId ? `${cloud.youtube.clientId.slice(0, 14)}...` : "Not Configured"}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">Auto-Posting Without Permission:</span>
              <strong className="text-emerald-700">BLOCKED (Manual Only)</strong>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <a
              href="/api/social/oauth/youtube/start"
              className="flex-1 inline-flex items-center justify-center gap-2 bg-red-600 hover:bg-red-700 text-white font-bold py-2.5 px-4 rounded-xl text-xs shadow-sm transition-all"
            >
              <Youtube className="w-4 h-4" />
              <span>
                {cloud?.youtube.oauthConnected ? "Reconnect YouTube Account" : "Connect YouTube via Google Login"}
              </span>
            </a>

            <button
              type="button"
              onClick={() => setShowYtSetup(!showYtSetup)}
              className="px-3.5 py-2.5 bg-gray-100 hover:bg-gray-200 text-charcoal font-bold rounded-xl text-xs flex items-center gap-1.5"
            >
              <KeyRound className="w-3.5 h-3.5" />
              <span>API Keys</span>
            </button>

            {cloud?.youtube.oauthConnected && (
              <button
                type="button"
                onClick={() => handleDisconnectCloud("YOUTUBE")}
                className="px-3 py-2.5 bg-red-50 hover:bg-red-100 text-red-700 font-bold rounded-xl text-xs flex items-center gap-1"
                title="Disconnect YouTube OAuth"
              >
                <Unlink className="w-3.5 h-3.5" />
                <span>Disconnect</span>
              </button>
            )}
          </div>

          {showYtSetup && (
            <div className="p-4 bg-red-50/50 border border-red-200 rounded-2xl space-y-3 text-xs">
              <p className="font-bold text-red-900">
                Google Cloud Console Setup (YouTube Data API v3):
              </p>
              <div className="bg-white p-2 rounded-xl border border-red-100 flex items-center justify-between gap-2">
                <div className="truncate">
                  <span className="text-[10px] text-gray-400 block">Authorized Redirect URI:</span>
                  <code className="text-[11px] font-mono text-primary">{ytRedirectUri}</code>
                </div>
                <button
                  type="button"
                  onClick={() => handleCopy(ytRedirectUri, "ytUri")}
                  className="px-2 py-1 bg-red-100 text-red-800 rounded-lg text-[10px] font-bold shrink-0"
                >
                  {copiedKey === "ytUri" ? "Copied!" : "Copy"}
                </button>
              </div>
              <input
                type="text"
                value={ytClientId}
                onChange={(e) => setYtClientId(e.target.value)}
                placeholder="Paste Google OAuth Client ID"
                className="w-full px-3 py-2 bg-white border border-gray-200 rounded-xl font-mono text-xs outline-none"
              />
              <input
                type="password"
                value={ytClientSecret}
                onChange={(e) => setYtClientSecret(e.target.value)}
                placeholder={cloud?.youtube.hasClientSecret ? "Secret Saved (leave blank to keep)" : "Paste Google Client Secret"}
                className="w-full px-3 py-2 bg-white border border-gray-200 rounded-xl font-mono text-xs outline-none"
              />
              <button
                type="button"
                disabled={savingCreds}
                onClick={() => handleSaveOauthCreds("YOUTUBE")}
                className="w-full py-2 bg-red-600 hover:bg-red-700 text-white font-bold rounded-xl"
              >
                {savingCreds ? "Saving..." : "Save Google OAuth Keys"}
              </button>
            </div>
          )}
        </div>

        {/* 2. Instagram Cloud Connect */}
        <div className="bg-white rounded-3xl border border-gray-200 p-5 sm:p-6 shadow-sm space-y-4">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-amber-500 via-pink-600 to-purple-600 text-white flex items-center justify-center shadow-sm">
                <Instagram className="w-6 h-6" />
              </div>
              <div>
                <h2 className="text-base font-black text-primary font-display">
                  Instagram Cloud Connect
                </h2>
                <p className="text-xs text-gray-500">
                  {cloud?.instagram.username ? `@${cloud.instagram.username}` : "@avnivoofficialindia"} • Meta Graph OAuth
                </p>
              </div>
            </div>
            <span
              className={`px-2.5 py-1 rounded-full text-[10px] font-black uppercase border ${
                cloud?.instagram.oauthConnected
                  ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                  : "bg-amber-50 text-amber-800 border-amber-200"
              }`}
            >
              {cloud?.instagram.oauthConnected ? "Cloud Connected" : "Auth Needed"}
            </span>
          </div>

          <div className="bg-surface rounded-2xl p-3.5 text-xs space-y-2 border border-gray-100">
            <div className="flex justify-between">
              <span className="text-gray-500">Meta App ID:</span>
              <span className="font-mono font-bold text-primary">
                {cloud?.instagram.appId ? `${cloud.instagram.appId.slice(0, 12)}...` : "Not Configured"}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">Auto-Posting Without Permission:</span>
              <strong className="text-emerald-700">BLOCKED (Manual Only)</strong>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <a
              href="/api/social/oauth/instagram/start"
              className="flex-1 inline-flex items-center justify-center gap-2 bg-gradient-to-r from-pink-600 to-purple-600 hover:opacity-95 text-white font-bold py-2.5 px-4 rounded-xl text-xs shadow-sm transition-all"
            >
              <Instagram className="w-4 h-4" />
              <span>
                {cloud?.instagram.oauthConnected ? "Reconnect Instagram Account" : "Connect Instagram via Meta Login"}
              </span>
            </a>

            <button
              type="button"
              onClick={() => setShowIgSetup(!showIgSetup)}
              className="px-3.5 py-2.5 bg-gray-100 hover:bg-gray-200 text-charcoal font-bold rounded-xl text-xs flex items-center gap-1.5"
            >
              <KeyRound className="w-3.5 h-3.5" />
              <span>API Keys</span>
            </button>

            {cloud?.instagram.oauthConnected && (
              <button
                type="button"
                onClick={() => handleDisconnectCloud("INSTAGRAM")}
                className="px-3 py-2.5 bg-red-50 hover:bg-red-100 text-red-700 font-bold rounded-xl text-xs flex items-center gap-1"
                title="Disconnect Instagram OAuth"
              >
                <Unlink className="w-3.5 h-3.5" />
                <span>Disconnect</span>
              </button>
            )}
          </div>

          {showIgSetup && (
            <div className="p-4 bg-pink-50/50 border border-pink-200 rounded-2xl space-y-3 text-xs">
              <p className="font-bold text-pink-950">
                Meta for Developers Setup (Instagram Business + Linked Facebook Page):
              </p>
              <div className="bg-white p-2 rounded-xl border border-pink-100 flex items-center justify-between gap-2">
                <div className="truncate">
                  <span className="text-[10px] text-gray-400 block">Valid OAuth Redirect URI:</span>
                  <code className="text-[11px] font-mono text-primary">{igRedirectUri}</code>
                </div>
                <button
                  type="button"
                  onClick={() => handleCopy(igRedirectUri, "igUri")}
                  className="px-2 py-1 bg-pink-100 text-pink-800 rounded-lg text-[10px] font-bold shrink-0"
                >
                  {copiedKey === "igUri" ? "Copied!" : "Copy"}
                </button>
              </div>
              <input
                type="text"
                value={igAppId}
                onChange={(e) => setIgAppId(e.target.value)}
                placeholder="Paste Meta App ID"
                className="w-full px-3 py-2 bg-white border border-gray-200 rounded-xl font-mono text-xs outline-none"
              />
              <input
                type="password"
                value={igAppSecret}
                onChange={(e) => setIgAppSecret(e.target.value)}
                placeholder={cloud?.instagram.hasAppSecret ? "Secret Saved (leave blank to keep)" : "Paste Meta App Secret"}
                className="w-full px-3 py-2 bg-white border border-gray-200 rounded-xl font-mono text-xs outline-none"
              />
              <button
                type="button"
                disabled={savingCreds}
                onClick={() => handleSaveOauthCreds("INSTAGRAM")}
                className="w-full py-2 bg-pink-600 hover:bg-pink-700 text-white font-bold rounded-xl"
              >
                {savingCreds ? "Saving..." : "Save Meta OAuth Keys"}
              </button>
            </div>
          )}
        </div>
      </div>

      {/* RECENT DRAFTS & PUBLISHED POSTS */}
      <div className="bg-white rounded-3xl border border-gray-200 p-5 sm:p-6 shadow-sm space-y-4">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div>
            <h3 className="text-base font-black text-primary font-display">
              Social Posts Queue (Drafts &amp; Published History)
            </h3>
            <p className="text-xs text-gray-500">
              Saved drafts never go live automatically — only posts you manually approve &amp; publish appear as Published.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setPermissionChecked(false);
              setShowComposer(true);
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-primary text-white rounded-xl text-xs font-bold hover:bg-primary/90"
          >
            <FilePlus2 className="w-3.5 h-3.5" />
            <span>New Draft / Post</span>
          </button>
        </div>

        {recentPosts.length === 0 ? (
          <div className="p-8 text-center bg-surface rounded-2xl border border-gray-100 text-xs text-gray-500">
            No social drafts or published posts yet. Click &ldquo;Create / Publish Post&rdquo; to prepare one!
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {recentPosts.map((post) => (
              <div key={post.id} className="p-4 rounded-2xl bg-surface border border-gray-200 flex flex-col justify-between space-y-3 text-xs">
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-black text-primary">{post.platform}</span>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        post.status === "PUBLISHED"
                          ? "bg-emerald-100 text-emerald-800"
                          : "bg-amber-100 text-amber-800"
                      }`}
                    >
                      {post.status}
                    </span>
                  </div>
                  <p className="text-gray-700 line-clamp-3 whitespace-pre-line">{post.caption}</p>
                </div>
                <div className="flex items-center justify-between pt-2 border-t border-gray-200/70">
                  {post.publishedUrl ? (
                    <a
                      href={post.publishedUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="text-secondary font-bold hover:underline inline-flex items-center gap-1"
                    >
                      <span>View Live</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        setPubPlatform(post.platform === "YOUTUBE" ? "YOUTUBE" : "INSTAGRAM");
                        setPubMediaType(post.mediaType === "VIDEO" ? "VIDEO" : "IMAGE");
                        setPubMediaUrl(post.mediaUrl || "");
                        setPubCaption(post.caption || "");
                        setPubHashtags(post.hashtags || "");
                        setPermissionChecked(false);
                        setShowComposer(true);
                      }}
                      className="text-secondary font-bold hover:underline"
                    >
                      Review &amp; Approve →
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={async () => {
                      await fetch("/api/admin/ai/social", {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({ action: "DELETE_POST", postId: post.id }),
                      });
                      fetchAll();
                    }}
                    className="text-gray-400 hover:text-red-600 p-1"
                    title="Delete"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 10 Channels Overview Grid */}
      <div>
        <h3 className="text-sm font-black text-primary font-display mb-3">
          All Registered Brand Channels
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
          {channels.map((chan) => {
            const cfg = PLATFORM_CONFIG[chan.platform] || {
              displayName: chan.platform,
              tagline: "Channel Presence",
              themeColor: "from-gray-700 to-gray-900",
              badgeColor: "bg-gray-100 text-gray-800 border-gray-300",
              registrationUrl: "#",
              suggestedHandle: "@avnivo",
              suggestedName: "AVNIVO",
              iconText: "🌐",
              bestFormat: "Standard Feed Post",
            };

            const isDrafting = draftingPlatform === chan.platform;

            return (
              <div
                key={chan.id}
                className="bg-white rounded-2xl p-4 border border-gray-100 shadow-sm hover:shadow-md transition-all flex flex-col justify-between space-y-3"
              >
                <div className="space-y-2.5">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-2">
                      <span className="w-9 h-9 rounded-xl bg-gray-100 flex items-center justify-center text-lg shadow-sm">
                        {cfg.iconText}
                      </span>
                      <div>
                        <h4 className="font-bold text-xs text-primary leading-tight">
                          {cfg.displayName}
                        </h4>
                        <span className="text-[10px] text-gray-400 block">{cfg.tagline}</span>
                      </div>
                    </div>

                    <span className={`px-2 py-0.5 rounded-full text-[9px] font-black uppercase border ${cfg.badgeColor}`}>
                      {chan.authStatus === "CLOUD_OAUTH_CONNECTED" ? "OAUTH LIVE" : chan.isConnected ? "LINKED" : "SETUP"}
                    </span>
                  </div>

                  <div className="p-2.5 bg-gray-50 rounded-xl border border-gray-100 space-y-1 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] text-gray-400 font-medium">Handle:</span>
                      <strong className="text-primary font-mono text-[11px] truncate max-w-[115px]">
                        {chan.accountHandle || cfg.suggestedHandle}
                      </strong>
                    </div>
                  </div>
                </div>

                <div className="space-y-1.5 pt-2 border-t border-gray-100">
                  <button
                    onClick={() => handleDraftPostForPlatform(chan.platform)}
                    disabled={isDrafting}
                    className="w-full py-2 bg-primary hover:bg-primary-dark text-white text-[11px] font-bold rounded-xl shadow-sm transition-all flex items-center justify-center gap-1.5"
                  >
                    {isDrafting ? (
                      <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    ) : (
                      <Sparkles className="w-3.5 h-3.5 text-accent" />
                    )}
                    <span>Draft AI Copy</span>
                  </button>

                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => {
                        setEditingChannel(chan);
                        setEditForm({
                          accountHandle: chan.accountHandle || cfg.suggestedHandle,
                          accountName: chan.accountName || cfg.suggestedName,
                          profileUrl: chan.profileUrl || "",
                          isConnected: chan.isConnected,
                        });
                      }}
                      className="flex-1 py-1.5 bg-gray-100 hover:bg-gray-200 text-charcoal text-[10px] font-bold rounded-lg transition-colors flex items-center justify-center gap-1"
                    >
                      <Sliders className="w-3 h-3 text-gray-500" />
                      <span>Config</span>
                    </button>

                    <a
                      href={chan.profileUrl || cfg.registrationUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="py-1.5 px-2 bg-blue-50 hover:bg-blue-100 text-secondary text-[10px] font-bold rounded-lg transition-colors flex items-center gap-1 border border-blue-200"
                    >
                      <ExternalLink className="w-3 h-3" />
                      <span>Open</span>
                    </a>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Permission-Gated Composer Modal */}
      {showComposer && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white w-full max-w-lg rounded-3xl p-6 shadow-2xl border border-gray-100 space-y-4 my-8 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b pb-3">
              <div>
                <h3 className="text-base font-black text-primary font-display">
                  Publish to Instagram / YouTube (Manual Approval Only)
                </h3>
                <p className="text-[11px] text-gray-400">
                  Requires your explicit checkbox permission to post
                </p>
              </div>
              <button
                onClick={() => setShowComposer(false)}
                className="p-1.5 rounded-full hover:bg-gray-100 text-gray-500 font-bold"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleManualApproveAndPublish} className="space-y-3.5 text-xs">
              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="font-bold text-gray-600 block mb-1">Platform *</label>
                  <select
                    value={pubPlatform}
                    onChange={(e) => {
                      const next = e.target.value as "INSTAGRAM" | "YOUTUBE";
                      setPubPlatform(next);
                      if (next === "YOUTUBE") setPubMediaType("VIDEO");
                    }}
                    className="w-full px-3 py-2 border border-gray-300 rounded-xl bg-white font-bold"
                  >
                    <option value="INSTAGRAM">Instagram Business</option>
                    <option value="YOUTUBE">YouTube Channel</option>
                  </select>
                </div>

                <div>
                  <label className="font-bold text-gray-600 block mb-1">Load From Product (Optional)</label>
                  <select
                    onChange={(e) => handleSelectProductPreset(e.target.value)}
                    defaultValue=""
                    className="w-full px-3 py-2 border border-gray-300 rounded-xl bg-white"
                  >
                    <option value="">-- Pick an AVNIVO Product --</option>
                    {products.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {pubPlatform === "YOUTUBE" && (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  <div className="sm:col-span-2">
                    <label className="font-bold text-gray-600 block mb-1">YouTube Video Title *</label>
                    <input
                      type="text"
                      value={pubTitle}
                      onChange={(e) => setPubTitle(e.target.value)}
                      placeholder="e.g. Seiko Watch Unboxing & Review"
                      className="w-full px-3 py-2 border border-gray-300 rounded-xl"
                    />
                  </div>
                  <div>
                    <label className="font-bold text-gray-600 block mb-1">Visibility</label>
                    <select
                      value={pubPrivacy}
                      onChange={(e) => setPubPrivacy(e.target.value as any)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-xl bg-white font-bold"
                    >
                      <option value="public">Public</option>
                      <option value="unlisted">Unlisted</option>
                      <option value="private">Private (Test)</option>
                    </select>
                  </div>
                </div>
              )}

              {pubPlatform === "INSTAGRAM" && (
                <div>
                  <label className="font-bold text-gray-600 block mb-1">Post Type</label>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setPubMediaType("IMAGE")}
                      className={`flex-1 py-2 rounded-xl border font-bold ${
                        pubMediaType === "IMAGE" ? "bg-pink-600 text-white border-pink-600" : "bg-surface text-gray-600"
                      }`}
                    >
                      Photo Post
                    </button>
                    <button
                      type="button"
                      onClick={() => setPubMediaType("VIDEO")}
                      className={`flex-1 py-2 rounded-xl border font-bold ${
                        pubMediaType === "VIDEO" ? "bg-pink-600 text-white border-pink-600" : "bg-surface text-gray-600"
                      }`}
                    >
                      Reel / Video
                    </button>
                  </div>
                </div>
              )}

              <div>
                <label className="font-bold text-gray-600 block mb-1">
                  Public Media URL ({pubPlatform === "YOUTUBE" || pubMediaType === "VIDEO" ? ".mp4 Video URL" : "Image URL"}) *
                </label>
                <input
                  type="url"
                  required
                  value={pubMediaUrl}
                  onChange={(e) => setPubMediaUrl(e.target.value)}
                  placeholder="https://ibrzfiwskfhlkfdjbyfv.supabase.co/storage/v1/object/public/..."
                  className="w-full px-3 py-2 border border-gray-300 rounded-xl"
                />
              </div>

              <div>
                <label className="font-bold text-gray-600 block mb-1">Caption / Description *</label>
                <textarea
                  rows={3}
                  required
                  value={pubCaption}
                  onChange={(e) => setPubCaption(e.target.value)}
                  placeholder="Write your caption or product description..."
                  className="w-full px-3 py-2 border border-gray-300 rounded-xl"
                />
              </div>

              <div>
                <label className="font-bold text-gray-600 block mb-1">Hashtags</label>
                <input
                  type="text"
                  value={pubHashtags}
                  onChange={(e) => setPubHashtags(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-xl"
                />
              </div>

              {/* Mandatory Owner Permission Checkbox */}
              <label className="flex items-start gap-2.5 p-3 bg-amber-50 border border-amber-200 rounded-2xl cursor-pointer">
                <input
                  type="checkbox"
                  checked={permissionChecked}
                  onChange={(e) => setPermissionChecked(e.target.checked)}
                  className="mt-0.5 rounded text-secondary"
                />
                <span className="text-[11px] font-bold text-amber-950 leading-snug">
                  I review this content and explicitly give my permission to publish it to my connected{" "}
                  {pubPlatform} account right now.
                </span>
              </label>

              <div className="flex items-center gap-2 pt-2 border-t">
                <button
                  type="button"
                  disabled={publishing || !pubCaption}
                  onClick={handleSaveDraftPost}
                  className="px-4 py-2.5 bg-gray-100 hover:bg-gray-200 text-charcoal font-bold rounded-xl"
                >
                  Save Draft Only
                </button>
                <button
                  type="submit"
                  disabled={publishing || !permissionChecked}
                  className="flex-1 py-2.5 bg-secondary hover:bg-secondary-dark text-white font-bold rounded-xl shadow disabled:opacity-40"
                >
                  {publishing ? "Publishing..." : `Approve & Publish to ${pubPlatform}`}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Channel Configuration Modal */}
      {editingChannel && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-md rounded-3xl p-6 shadow-2xl border border-gray-100 space-y-4">
            <div className="flex items-center justify-between border-b pb-3">
              <div>
                <h3 className="text-base font-bold text-primary font-display">
                  Configure {editingChannel.platform}
                </h3>
                <span className="text-xs text-gray-400">Manage handle &amp; profile URL</span>
              </div>
              <button
                onClick={() => setEditingChannel(null)}
                className="p-1 rounded-lg hover:bg-gray-100 text-gray-500 font-bold"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSaveChannel} className="space-y-3 text-xs">
              <div>
                <label className="font-bold text-charcoal block mb-1">Account Display Name:</label>
                <input
                  type="text"
                  value={editForm.accountName}
                  onChange={(e) => setEditForm({ ...editForm, accountName: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-xl"
                />
              </div>

              <div>
                <label className="font-bold text-charcoal block mb-1">Username / Handle:</label>
                <input
                  type="text"
                  value={editForm.accountHandle}
                  onChange={(e) => setEditForm({ ...editForm, accountHandle: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-xl"
                />
              </div>

              <div>
                <label className="font-bold text-charcoal block mb-1">Public Profile Link:</label>
                <input
                  type="text"
                  value={editForm.profileUrl}
                  onChange={(e) => setEditForm({ ...editForm, profileUrl: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-xl"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-4 border-t">
                <button
                  type="button"
                  onClick={() => setEditingChannel(null)}
                  className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-charcoal font-bold rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-secondary hover:bg-secondary-dark text-white font-bold rounded-xl shadow"
                >
                  Save Channel Settings
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default function SocialMediaHubPage() {
  return (
    <Suspense fallback={<div className="p-8 text-center text-xs text-gray-500">Loading Social Cloud Hub...</div>}>
      <SocialMediaHubContent />
    </Suspense>
  );
}
