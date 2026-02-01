"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

interface ActivityEvent {
  id: string;
  postId: string;
  postTitle: string | null;
  contentType: string;
  platform: string;
  platformName: string | null;
  status: string;
  scheduledFor: string;
  postedAt: string | null;
  errorMessage: string | null;
  externalPostId: string | null;
  caption: string | null;
  createdAt: string;
  updatedAt: string;
}

const platformMeta: Record<string, { name: string; icon: string; color: string }> = {
  YOUTUBE: { name: "YouTube", icon: "▶️", color: "text-red-400" },
  INSTAGRAM: { name: "Instagram", icon: "📸", color: "text-pink-400" },
  TIKTOK: { name: "TikTok", icon: "🎵", color: "text-cyan-400" },
};

const statusConfig: Record<string, { label: string; color: string; bg: string; dot: string }> = {
  POSTED: { label: "Published", color: "text-emerald-400", bg: "bg-emerald-500/10 border-emerald-500/20", dot: "bg-emerald-400" },
  PENDING: { label: "Pending", color: "text-amber-400", bg: "bg-amber-500/10 border-amber-500/20", dot: "bg-amber-400 animate-pulse" },
  POSTING: { label: "Publishing", color: "text-blue-400", bg: "bg-blue-500/10 border-blue-500/20", dot: "bg-blue-400 animate-pulse" },
  FAILED: { label: "Failed", color: "text-red-400", bg: "bg-red-500/10 border-red-500/20", dot: "bg-red-400" },
  CANCELLED: { label: "Cancelled", color: "text-white/40", bg: "bg-white/5 border-white/10", dot: "bg-white/40" },
};

export default function Activity() {
  const [events, setEvents] = useState<ActivityEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<string>("all");

  useEffect(() => {
    fetch("/api/activity")
      .then((res) => res.json())
      .then((data) => {
        setEvents(Array.isArray(data) ? data : []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const filtered = filter === "all"
    ? events
    : events.filter((e) => e.status === filter);

  const statusCounts = events.reduce((acc, e) => {
    acc[e.status] = (acc[e.status] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  // Group by date
  const grouped = filtered.reduce((acc, event) => {
    const date = new Date(event.updatedAt).toLocaleDateString("en-US", {
      weekday: "long",
      month: "long",
      day: "numeric",
    });
    if (!acc[date]) acc[date] = [];
    acc[date].push(event);
    return acc;
  }, {} as Record<string, ActivityEvent[]>);

  return (
    <div className="min-h-screen bg-black text-white">
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-[-20%] left-[20%] w-[500px] h-[500px] rounded-full bg-purple-500/[0.03] blur-[100px]" />
      </div>

      <nav className="glass-nav sticky top-0 z-50 border-b border-white/[0.06]">
        <div className="max-w-[1120px] mx-auto px-6 h-12 flex items-center justify-between">
          <div className="flex items-center gap-8">
            <Link href="/dashboard" className="text-[15px] font-semibold tracking-tight opacity-90">
              🌸 Bloom
            </Link>
            <div className="hidden sm:flex items-center gap-6">
              <Link href="/dashboard" className="text-[13px] text-white/40 hover:text-white/70 transition-colors">Dashboard</Link>
              <Link href="/queue" className="text-[13px] text-white/40 hover:text-white/70 transition-colors">Queue</Link>
              <Link href="/activity" className="text-[13px] text-white/80 font-medium">Activity</Link>
              <Link href="/settings" className="text-[13px] text-white/40 hover:text-white/70 transition-colors">Settings</Link>
            </div>
          </div>
          <Link href="/upload" className="btn-primary !py-1.5 !px-4 !text-[13px] !rounded-full">New Post</Link>
        </div>
      </nav>

      <main className="relative max-w-[900px] mx-auto px-6 py-10 space-y-8">
        <div className="animate-fade-in">
          <h1 className="text-[28px] font-bold tracking-tight mb-2">Activity</h1>
          <p className="text-[15px] text-white/40">Full history of all publish events.</p>
        </div>

        {/* Filter Tabs */}
        <div className="animate-fade-in stagger-1 flex items-center gap-2 flex-wrap">
          {[
            { key: "all", label: "All", count: events.length },
            { key: "POSTED", label: "Published", count: statusCounts.POSTED || 0 },
            { key: "PENDING", label: "Pending", count: statusCounts.PENDING || 0 },
            { key: "FAILED", label: "Failed", count: statusCounts.FAILED || 0 },
            { key: "CANCELLED", label: "Cancelled", count: statusCounts.CANCELLED || 0 },
          ].map((tab) => (
            <button
              key={tab.key}
              onClick={() => setFilter(tab.key)}
              className={`text-[13px] font-medium px-3.5 py-1.5 rounded-full border transition-all ${
                filter === tab.key
                  ? "bg-purple-500/10 border-purple-500/30 text-purple-300"
                  : "border-white/[0.06] text-white/30 hover:text-white/50 hover:border-white/[0.1]"
              }`}
            >
              {tab.label}
              {tab.count > 0 && (
                <span className="ml-1.5 text-[11px] opacity-60">{tab.count}</span>
              )}
            </button>
          ))}
        </div>

        {/* Events */}
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <div className="w-5 h-5 border-2 border-purple-500/30 border-t-purple-500 rounded-full animate-spin" />
          </div>
        ) : filtered.length === 0 ? (
          <div className="animate-fade-in rounded-2xl border border-white/[0.06] bg-white/[0.02] py-20 text-center">
            <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-white/[0.04] border border-white/[0.06] mb-5">
              <span className="text-2xl">📋</span>
            </div>
            <h3 className="text-[19px] font-semibold tracking-tight mb-2">No activity yet</h3>
            <p className="text-[15px] text-white/30">Publish your first post to see activity here.</p>
          </div>
        ) : (
          <div className="space-y-8 animate-fade-in stagger-2">
            {Object.entries(grouped).map(([date, items]) => (
              <div key={date}>
                <h2 className="text-[13px] font-semibold text-white/30 uppercase tracking-[0.08em] mb-3">
                  {date}
                </h2>
                <div className="space-y-2">
                  {items.map((event) => {
                    const meta = platformMeta[event.platform] || { name: event.platform, icon: "📱", color: "text-white/50" };
                    const sc = statusConfig[event.status] || statusConfig.CANCELLED;

                    return (
                      <div
                        key={event.id}
                        className={`rounded-xl border p-4 flex items-center gap-4 transition-all ${sc.bg}`}
                      >
                        {/* Platform icon */}
                        <div className="w-9 h-9 rounded-lg bg-white/[0.06] flex items-center justify-center text-base flex-shrink-0">
                          {meta.icon}
                        </div>

                        {/* Content */}
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-0.5">
                            <Link
                              href={`/post/${event.postId}`}
                              className="text-[14px] font-medium truncate hover:text-purple-300 transition-colors"
                            >
                              {event.postTitle || "Untitled"}
                            </Link>
                            <span className="text-[11px] text-white/20">→</span>
                            <span className={`text-[12px] font-medium ${meta.color}`}>
                              {meta.name}
                            </span>
                          </div>
                          {event.errorMessage && (
                            <p className="text-[12px] text-red-400/70 truncate">{event.errorMessage}</p>
                          )}
                          {event.externalPostId && (
                            <a
                              href={event.externalPostId}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-[12px] text-purple-400/70 hover:text-purple-300"
                            >
                              View →
                            </a>
                          )}
                        </div>

                        {/* Status + time */}
                        <div className="text-right flex-shrink-0">
                          <div className="flex items-center gap-1.5 justify-end mb-0.5">
                            <span className={`w-1.5 h-1.5 rounded-full ${sc.dot}`} />
                            <span className={`text-[12px] font-medium ${sc.color}`}>
                              {sc.label}
                            </span>
                          </div>
                          <span className="text-[11px] text-white/20 tabular-nums">
                            {new Date(event.updatedAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
