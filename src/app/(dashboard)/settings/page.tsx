"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

interface Platform {
  id: string;
  platformType: string;
  isConnected: boolean;
  displayName: string | null;
  createdAt: string;
}

const platformMeta: Record<string, { name: string; icon: string; color: string; gradient: string }> = {
  YOUTUBE: { name: "YouTube", icon: "▶️", color: "text-red-400", gradient: "from-red-500/10 to-red-600/5" },
  INSTAGRAM: { name: "Instagram", icon: "📸", color: "text-pink-400", gradient: "from-pink-500/10 to-purple-500/5" },
  TIKTOK: { name: "TikTok", icon: "🎵", color: "text-cyan-400", gradient: "from-cyan-400/10 to-pink-500/5" },
};

export default function Settings() {
  const [platforms, setPlatforms] = useState<Platform[]>([]);
  const [loading, setLoading] = useState(true);
  const [disconnecting, setDisconnecting] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/platforms")
      .then((res) => res.json())
      .then((data) => {
        setPlatforms(Array.isArray(data) ? data : []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const handleDisconnect = async (platformId: string, platformType: string) => {
    if (!confirm(`Disconnect ${platformMeta[platformType]?.name || platformType}? You'll need to reconnect to publish there.`)) return;

    setDisconnecting(platformId);
    try {
      const res = await fetch(`/api/platforms/${platformId}/disconnect`, { method: "POST" });
      if (res.ok) {
        setPlatforms((prev) =>
          prev.map((p) =>
            p.id === platformId
              ? { ...p, isConnected: false, displayName: null }
              : p
          )
        );
      }
    } catch {
      // silently handle
    } finally {
      setDisconnecting(null);
    }
  };

  const connectedPlatforms = platforms.filter((p) => p.isConnected);
  const disconnectedPlatforms = platforms.filter((p) => !p.isConnected);

  return (
    <div className="min-h-screen bg-black text-white">
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-[-10%] right-[-10%] w-[500px] h-[500px] rounded-full bg-purple-500/[0.03] blur-[100px]" />
      </div>

      <nav className="glass-nav sticky top-0 z-50 border-b border-white/[0.06]">
        <div className="max-w-[1120px] mx-auto px-6 h-12 flex items-center justify-between">
          <div className="flex items-center gap-8">
            <Link href="/dashboard" className="text-[15px] font-semibold tracking-tight opacity-90">
              🌸 Bloom
            </Link>
            <div className="hidden sm:flex items-center gap-6">
              <Link href="/dashboard" className="text-[13px] text-white/40 hover:text-white/70 transition-colors">
                Dashboard
              </Link>
              <Link href="/queue" className="text-[13px] text-white/40 hover:text-white/70 transition-colors">
                Queue
              </Link>
              <Link href="/settings" className="text-[13px] text-white/80 font-medium">
                Settings
              </Link>
            </div>
          </div>
          <Link href="/upload" className="btn-primary !py-1.5 !px-4 !text-[13px] !rounded-full">
            New Post
          </Link>
        </div>
      </nav>

      <main className="relative max-w-[780px] mx-auto px-6 py-10 space-y-10">
        <div className="animate-fade-in">
          <h1 className="text-[28px] font-bold tracking-tight mb-2">Settings</h1>
          <p className="text-[15px] text-white/40">Manage connected platforms and account preferences.</p>
        </div>

        {/* Connected Platforms */}
        <section className="animate-fade-in stagger-1">
          <h2 className="text-[13px] font-semibold text-white/40 uppercase tracking-[0.08em] mb-4">
            Connected Platforms
          </h2>

          {loading ? (
            <div className="flex items-center justify-center py-12">
              <div className="w-5 h-5 border-2 border-purple-500/30 border-t-purple-500 rounded-full animate-spin" />
            </div>
          ) : connectedPlatforms.length === 0 ? (
            <div className="rounded-2xl border border-white/[0.06] bg-white/[0.02] py-12 text-center">
              <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-white/[0.04] border border-white/[0.06] mb-5">
                <span className="text-2xl">🔌</span>
              </div>
              <p className="text-[15px] text-white/30 mb-4">No platforms connected yet.</p>
              <Link href="/dashboard" className="text-[13px] text-purple-400 hover:text-purple-300 font-medium">
                Go to Dashboard to connect →
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {connectedPlatforms.map((platform) => {
                const meta = platformMeta[platform.platformType] || { name: platform.platformType, icon: "📱", color: "text-white/50", gradient: "" };
                const isDisconnecting = disconnecting === platform.id;

                return (
                  <div
                    key={platform.id}
                    className="rounded-2xl border border-white/[0.06] bg-white/[0.02] hover:bg-white/[0.04] transition-all duration-300 p-5 flex items-center justify-between"
                  >
                    <div className="flex items-center gap-4">
                      <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${meta.gradient} border border-white/[0.06] flex items-center justify-center text-xl`}>
                        {meta.icon}
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className={`text-[15px] font-semibold ${meta.color}`}>{meta.name}</h3>
                          <div className="flex items-center gap-1">
                            <div className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                            <span className="text-[11px] text-emerald-400/80">Connected</span>
                          </div>
                        </div>
                        <p className="text-[13px] text-white/30">
                          {platform.displayName || "Account connected"}
                          {" · "}
                          Connected {new Date(platform.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric" })}
                        </p>
                      </div>
                    </div>

                    <button
                      onClick={() => handleDisconnect(platform.id, platform.platformType)}
                      disabled={isDisconnecting}
                      className="flex items-center gap-1.5 text-[13px] font-medium text-red-400/60 hover:text-red-400 transition-colors px-3 py-2 rounded-xl hover:bg-red-500/[0.06]"
                    >
                      {isDisconnecting ? (
                        <div className="w-3.5 h-3.5 border-2 border-red-400/30 border-t-red-400 rounded-full animate-spin" />
                      ) : (
                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M13.181 8.68a4.503 4.503 0 011.903 6.405m-9.768-2.782L3.56 14.06a4.5 4.5 0 006.364 6.365l.724-.724m2.166-7.534l.724-.724a4.5 4.5 0 00-6.364-6.364l-1.757 1.757" />
                        </svg>
                      )}
                      Disconnect
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Available Platforms */}
        {disconnectedPlatforms.length > 0 && (
          <section className="animate-fade-in stagger-2">
            <h2 className="text-[13px] font-semibold text-white/40 uppercase tracking-[0.08em] mb-4">
              Available Platforms
            </h2>
            <div className="space-y-3">
              {disconnectedPlatforms.map((platform) => {
                const meta = platformMeta[platform.platformType] || { name: platform.platformType, icon: "📱", color: "text-white/30", gradient: "" };
                return (
                  <div
                    key={platform.id}
                    className="rounded-2xl border border-white/[0.06] bg-white/[0.02] p-5 flex items-center justify-between"
                  >
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-xl bg-white/[0.04] border border-white/[0.06] flex items-center justify-center text-xl opacity-40">
                        {meta.icon}
                      </div>
                      <div>
                        <h3 className="text-[15px] font-semibold text-white/40">{meta.name}</h3>
                        <p className="text-[13px] text-white/20">Not connected</p>
                      </div>
                    </div>
                    <a
                      href={`/api/connect?platform=${platform.platformType.toLowerCase()}`}
                      className="flex items-center gap-1.5 text-[13px] font-medium text-purple-400 hover:text-purple-300 transition-colors px-4 py-2 rounded-xl bg-purple-500/[0.06] border border-purple-500/20"
                    >
                      Connect
                      <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
                      </svg>
                    </a>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* Scheduling */}
        <section className="animate-fade-in stagger-3">
          <h2 className="text-[13px] font-semibold text-white/40 uppercase tracking-[0.08em] mb-4">
            Scheduling
          </h2>
          <div className="rounded-2xl border border-white/[0.06] bg-white/[0.02] p-6">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-[15px] font-semibold mb-1">Auto-publish Worker</h3>
                <p className="text-[13px] text-white/30">Checks for scheduled posts every 5 minutes and publishes them automatically.</p>
              </div>
              <div className="flex items-center gap-1.5">
                <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                <span className="text-[12px] font-medium text-emerald-400/80">Active</span>
              </div>
            </div>
            <div className="p-3 rounded-xl bg-white/[0.03] border border-white/[0.06]">
              <code className="text-[12px] text-white/40 font-mono">
                POST /api/cron/publish — every 5 min via Clawdbot cron
              </code>
            </div>
          </div>
        </section>

        {/* About */}
        <section className="animate-fade-in stagger-4 pb-12">
          <h2 className="text-[13px] font-semibold text-white/40 uppercase tracking-[0.08em] mb-4">
            About
          </h2>
          <div className="rounded-2xl border border-white/[0.06] bg-white/[0.02] p-6">
            <div className="flex items-center gap-3 mb-4">
              <span className="text-2xl">🌸</span>
              <div>
                <h3 className="text-[17px] font-bold tracking-tight">Bloom</h3>
                <p className="text-[13px] text-white/30">Create once. Bloom everywhere.</p>
              </div>
            </div>
            <p className="text-[13px] text-white/20">
              Content distribution platform. Upload your content once and push it to YouTube Shorts, Instagram Reels, and TikTok — formatted perfectly for each platform.
            </p>
          </div>
        </section>
      </main>
    </div>
  );
}
