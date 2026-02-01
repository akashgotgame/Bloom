"use client";

import { useSearchParams } from "next/navigation";
import { useEffect, useState, Suspense } from "react";
import Link from "next/link";

interface Platform {
  id: string;
  platformType: string;
  isConnected: boolean;
  displayName: string | null;
}

interface Post {
  id: string;
  title: string | null;
  contentType: string;
  status: string;
  createdAt: string;
  scheduledPosts: {
    id: string;
    status: string;
    platform: { platformType: string };
    postedAt: string | null;
    externalPostId: string | null;
    errorMessage: string | null;
  }[];
}

interface Stats {
  totalPosts: number;
  published: number;
  scheduled: number;
  failed: number;
  drafts: number;
  platformBreakdown: Record<string, number>;
}

const platformConfig = [
  {
    type: "YOUTUBE",
    name: "YouTube",
    icon: (
      <svg viewBox="0 0 24 24" className="w-6 h-6" fill="currentColor">
        <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/>
      </svg>
    ),
    gradient: "from-red-500 to-red-600",
    lightGradient: "from-red-500/10 to-red-600/5",
    accentColor: "text-red-400",
    connectedBg: "bg-red-500/10 border-red-500/20",
  },
  {
    type: "INSTAGRAM",
    name: "Instagram",
    icon: (
      <svg viewBox="0 0 24 24" className="w-6 h-6" fill="currentColor">
        <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 1 0 0 12.324 6.162 6.162 0 0 0 0-12.324zM12 16a4 4 0 1 1 0-8 4 4 0 0 1 0 8zm6.406-11.845a1.44 1.44 0 1 0 0 2.881 1.44 1.44 0 0 0 0-2.881z"/>
      </svg>
    ),
    gradient: "from-pink-500 via-purple-500 to-orange-400",
    lightGradient: "from-pink-500/10 via-purple-500/5 to-orange-400/5",
    accentColor: "text-pink-400",
    connectedBg: "bg-pink-500/10 border-pink-500/20",
  },
  {
    type: "TIKTOK",
    name: "TikTok",
    icon: (
      <svg viewBox="0 0 24 24" className="w-6 h-6" fill="currentColor">
        <path d="M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.15 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07z"/>
      </svg>
    ),
    gradient: "from-cyan-400 to-pink-500",
    lightGradient: "from-cyan-400/10 to-pink-500/5",
    accentColor: "text-cyan-400",
    connectedBg: "bg-cyan-500/10 border-cyan-500/20",
  },
];

const statCards = [
  { key: "totalPosts", label: "Total Posts", icon: "📊", color: "text-purple-400", bg: "bg-purple-500/10 border-purple-500/20" },
  { key: "published", label: "Published", icon: "✅", color: "text-emerald-400", bg: "bg-emerald-500/10 border-emerald-500/20" },
  { key: "scheduled", label: "Scheduled", icon: "📅", color: "text-amber-400", bg: "bg-amber-500/10 border-amber-500/20" },
  { key: "failed", label: "Failed", icon: "⚠️", color: "text-red-400", bg: "bg-red-500/10 border-red-500/20" },
];

function DashboardContent() {
  const searchParams = useSearchParams();
  const connected = searchParams.get("connected");
  const error = searchParams.get("error");

  const [platforms, setPlatforms] = useState<Platform[]>([]);
  const [posts, setPosts] = useState<Post[]>([]);
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);
  const [showToast, setShowToast] = useState(true);
  const [retrying, setRetrying] = useState<string | null>(null);

  useEffect(() => {
    Promise.all([
      fetch("/api/platforms").then((r) => r.json()),
      fetch("/api/posts").then((r) => r.json()),
      fetch("/api/stats").then((r) => r.json()),
    ])
      .then(([platformData, postData, statsData]) => {
        setPlatforms(Array.isArray(platformData) ? platformData : []);
        setPosts(Array.isArray(postData) ? postData : []);
        setStats(statsData);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (connected || error) {
      const timer = setTimeout(() => setShowToast(false), 5000);
      return () => clearTimeout(timer);
    }
  }, [connected, error]);

  const handleRetry = async (postId: string) => {
    setRetrying(postId);
    try {
      const res = await fetch(`/api/posts/${postId}/retry`, { method: "POST" });
      const data = await res.json();
      if (data.retried > 0) {
        // Refresh posts
        const updated = await fetch("/api/posts").then((r) => r.json());
        setPosts(Array.isArray(updated) ? updated : []);
        const updatedStats = await fetch("/api/stats").then((r) => r.json());
        setStats(updatedStats);
      }
    } catch {
      // silently handle
    } finally {
      setRetrying(null);
    }
  };

  const handleDelete = async (postId: string) => {
    if (!confirm("Delete this post?")) return;
    try {
      await fetch(`/api/posts/${postId}`, { method: "DELETE" });
      setPosts((prev) => prev.filter((p) => p.id !== postId));
      const updatedStats = await fetch("/api/stats").then((r) => r.json());
      setStats(updatedStats);
    } catch {
      // silently handle
    }
  };

  const statusStyles: Record<string, string> = {
    PUBLISHED: "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20",
    FAILED: "bg-red-500/10 text-red-400 border border-red-500/20",
    PUBLISHING: "bg-amber-500/10 text-amber-400 border border-amber-500/20",
    QUEUED: "bg-blue-500/10 text-blue-400 border border-blue-500/20",
    DRAFT: "bg-white/5 text-white/40 border border-white/10",
  };

  return (
    <div className="min-h-screen bg-black text-white">
      {/* Ambient glow */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-[-20%] right-[-10%] w-[600px] h-[600px] rounded-full bg-purple-500/[0.04] blur-[100px]" />
      </div>

      {/* Navigation */}
      <nav className="glass-nav sticky top-0 z-50 border-b border-white/[0.06]">
        <div className="max-w-[1120px] mx-auto px-6 h-12 flex items-center justify-between">
          <div className="flex items-center gap-8">
            <Link href="/dashboard" className="text-[15px] font-semibold tracking-tight opacity-90">
              🌸 Bloom
            </Link>
            <div className="hidden sm:flex items-center gap-6">
              <Link href="/dashboard" className="text-[13px] text-white/80 font-medium">
                Dashboard
              </Link>
              <Link href="/queue" className="text-[13px] text-white/40 hover:text-white/70 transition-colors">
                Queue
              </Link>
              <Link href="/activity" className="text-[13px] text-white/40 hover:text-white/70 transition-colors">
                Activity
              </Link>
              <Link href="/settings" className="text-[13px] text-white/40 hover:text-white/70 transition-colors">
                Settings
              </Link>
            </div>
          </div>
          <Link href="/upload" className="btn-primary !py-1.5 !px-4 !text-[13px] !rounded-full">
            New Post
          </Link>
        </div>
      </nav>

      <main className="relative max-w-[1120px] mx-auto px-6 py-10 space-y-12">
        {/* Notifications */}
        {connected && showToast && (
          <div className="animate-fade-in rounded-2xl p-4 px-5 bg-emerald-500/[0.08] border border-emerald-500/20 flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-emerald-500/20 flex items-center justify-center flex-shrink-0">
              <span className="text-emerald-400 text-sm">✓</span>
            </div>
            <p className="text-[15px] text-emerald-300/90">
              Successfully connected <span className="font-medium text-emerald-300">{connected}</span>
            </p>
          </div>
        )}
        {error && showToast && (
          <div className="animate-fade-in rounded-2xl p-4 px-5 bg-red-500/[0.08] border border-red-500/20 flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-red-500/20 flex items-center justify-center flex-shrink-0">
              <span className="text-red-400 text-sm">✕</span>
            </div>
            <p className="text-[15px] text-red-300/90">
              Connection failed: <span className="font-medium text-red-300">{error}</span>
            </p>
          </div>
        )}

        {/* Stats Overview */}
        {stats && (stats.totalPosts > 0 || stats.scheduled > 0) && (
          <section className="animate-fade-in">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {statCards.map((card) => (
                <div
                  key={card.key}
                  className={`rounded-2xl p-5 border ${card.bg} transition-all duration-300`}
                >
                  <div className="flex items-center gap-2.5 mb-3">
                    <span className="text-lg">{card.icon}</span>
                    <span className="text-[12px] font-medium text-white/40 uppercase tracking-[0.06em]">
                      {card.label}
                    </span>
                  </div>
                  <div className={`text-[32px] font-bold tracking-tight ${card.color}`}>
                    {stats[card.key as keyof Stats] as number}
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Platforms */}
        <section className="animate-fade-in stagger-1">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-[13px] font-semibold text-white/40 uppercase tracking-[0.08em]">
              Platforms
            </h2>
            <span className="text-[12px] text-white/20">
              {platforms.filter((p) => p.isConnected).length} of {platformConfig.length} connected
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {platformConfig.map((pc) => {
              const platform = platforms.find((p) => p.platformType === pc.type);
              const isConnected = platform?.isConnected;
              const publishCount = stats?.platformBreakdown?.[pc.type] || 0;

              return (
                <div
                  key={pc.type}
                  className={`group relative rounded-2xl p-6 border transition-all duration-300 ${
                    isConnected
                      ? `${pc.connectedBg}`
                      : "bg-white/[0.02] border-white/[0.06] hover:bg-white/[0.04] hover:border-white/[0.1]"
                  }`}
                >
                  <div className="flex items-start justify-between mb-5">
                    <div className={`p-2.5 rounded-xl ${isConnected ? `bg-gradient-to-br ${pc.lightGradient}` : "bg-white/[0.04]"}`}>
                      <div className={isConnected ? pc.accentColor : "text-white/30"}>
                        {pc.icon}
                      </div>
                    </div>
                    {isConnected ? (
                      <div className="flex items-center gap-1.5">
                        <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                        <span className="text-[11px] font-medium text-emerald-400/80">Connected</span>
                      </div>
                    ) : (
                      <span className="text-[11px] font-medium text-white/20">Not connected</span>
                    )}
                  </div>

                  <h3 className="text-[17px] font-semibold tracking-tight mb-1">{pc.name}</h3>

                  {isConnected ? (
                    <div>
                      <p className="text-[13px] text-white/30">
                        {platform?.displayName || "Ready to publish"}
                      </p>
                      {publishCount > 0 && (
                        <p className="text-[12px] text-white/20 mt-1">
                          {publishCount} post{publishCount !== 1 ? "s" : ""} published
                        </p>
                      )}
                    </div>
                  ) : (
                    <a
                      href={`/api/connect?platform=${pc.type.toLowerCase()}`}
                      className="inline-flex items-center gap-1.5 mt-3 text-[13px] font-medium text-purple-400 hover:text-purple-300 transition-colors"
                    >
                      Connect
                      <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
                      </svg>
                    </a>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        {/* Recent Posts */}
        <section className="animate-fade-in stagger-2">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-[13px] font-semibold text-white/40 uppercase tracking-[0.08em]">
              Recent Posts
            </h2>
            {posts.length > 0 && (
              <span className="text-[12px] text-white/20">{posts.length} total</span>
            )}
          </div>

          {loading ? (
            <div className="flex items-center justify-center py-20">
              <div className="w-5 h-5 border-2 border-purple-500/30 border-t-purple-500 rounded-full animate-spin" />
            </div>
          ) : posts.length === 0 ? (
            <div className="relative rounded-2xl border border-white/[0.06] bg-white/[0.02] py-20 px-8 text-center overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-b from-purple-500/[0.03] to-transparent pointer-events-none" />
              <div className="relative">
                <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-white/[0.04] border border-white/[0.06] mb-6">
                  <span className="text-3xl">🌱</span>
                </div>
                <h3 className="text-[21px] font-semibold tracking-tight mb-2">
                  No posts yet
                </h3>
                <p className="text-[15px] text-white/30 mb-8 max-w-sm mx-auto">
                  Upload your first piece of content and watch it bloom across every platform.
                </p>
                <Link href="/upload" className="btn-primary glow-sm">
                  Upload Content
                </Link>
              </div>
            </div>
          ) : (
            <div className="space-y-2">
              {posts.map((post) => {
                const hasFailed = post.scheduledPosts.some((sp) => sp.status === "FAILED");
                const isRetrying = retrying === post.id;

                return (
                  <div
                    key={post.id}
                    className="group rounded-2xl border border-white/[0.06] bg-white/[0.02] hover:bg-white/[0.04] hover:border-white/[0.1] transition-all duration-300 p-5"
                  >
                    <div className="flex items-center justify-between">
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-3 mb-1.5">
                          <Link
                            href={`/post/${post.id}`}
                            className="text-[15px] font-medium truncate hover:text-purple-300 transition-colors"
                          >
                            {post.title || "Untitled"}
                          </Link>
                          <span className={`text-[11px] font-medium px-2 py-0.5 rounded-full flex-shrink-0 ${statusStyles[post.status] || statusStyles.DRAFT}`}>
                            {post.status}
                          </span>
                        </div>
                        <div className="flex items-center gap-4">
                          <span className="text-[12px] text-white/25">
                            {post.contentType}
                          </span>
                          <span className="text-[12px] text-white/15">
                            {new Date(post.createdAt).toLocaleDateString()}
                          </span>
                        </div>
                        {post.scheduledPosts.length > 0 && (
                          <div className="flex gap-2 mt-3">
                            {post.scheduledPosts.map((sp) => {
                              const pc = platformConfig.find(
                                (c) => c.type === sp.platform.platformType
                              );
                              return (
                                <div
                                  key={sp.id}
                                  className={`flex items-center gap-1.5 text-[11px] px-2 py-1 rounded-lg ${
                                    sp.status === "POSTED"
                                      ? "bg-emerald-500/10 text-emerald-400"
                                      : sp.status === "FAILED"
                                      ? "bg-red-500/10 text-red-400"
                                      : sp.status === "POSTING"
                                      ? "bg-amber-500/10 text-amber-400"
                                      : "bg-white/5 text-white/40"
                                  }`}
                                  title={sp.errorMessage || undefined}
                                >
                                  <span className="w-3.5 h-3.5 opacity-60">{pc?.icon}</span>
                                  {sp.status}
                                </div>
                              );
                            })}
                          </div>
                        )}
                      </div>

                      <div className="flex items-center gap-2 ml-4 opacity-0 group-hover:opacity-100 transition-opacity">
                        {hasFailed && (
                          <button
                            onClick={() => handleRetry(post.id)}
                            disabled={isRetrying}
                            className="flex items-center gap-1.5 text-[13px] font-medium text-amber-400 hover:text-amber-300 transition-colors px-3 py-1.5 rounded-lg bg-amber-500/10 border border-amber-500/20"
                          >
                            {isRetrying ? (
                              <div className="w-3.5 h-3.5 border-2 border-amber-400/30 border-t-amber-400 rounded-full animate-spin" />
                            ) : (
                              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                <path strokeLinecap="round" strokeLinejoin="round" d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0l3.181 3.183a8.25 8.25 0 0013.803-3.7M4.031 9.865a8.25 8.25 0 0113.803-3.7l3.181 3.182" />
                              </svg>
                            )}
                            Retry
                          </button>
                        )}

                        {post.status === "DRAFT" && (
                          <Link
                            href={`/post/${post.id}/schedule`}
                            className="btn-secondary !text-[13px] !py-1.5 !px-4"
                          >
                            Publish
                          </Link>
                        )}

                        <button
                          onClick={() => handleDelete(post.id)}
                          className="text-[13px] text-white/20 hover:text-red-400 transition-colors p-1.5"
                          title="Delete post"
                        >
                          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="m14.74 9-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0" />
                          </svg>
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

export default function Dashboard() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-black flex items-center justify-center">
          <div className="w-5 h-5 border-2 border-purple-500/30 border-t-purple-500 rounded-full animate-spin" />
        </div>
      }
    >
      <DashboardContent />
    </Suspense>
  );
}
