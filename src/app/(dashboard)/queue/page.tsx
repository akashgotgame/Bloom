"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { PLATFORM_CONFIGS } from "@/types";

interface ScheduledPost {
  id: string;
  scheduledFor: string;
  caption: string | null;
  status: string;
  errorMessage: string | null;
  post: {
    id: string;
    title: string | null;
    contentType: string;
  };
  platform: {
    platformType: keyof typeof PLATFORM_CONFIGS;
    displayName: string | null;
  };
}

export default function Queue() {
  const [queue, setQueue] = useState<ScheduledPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [bulkAction, setBulkAction] = useState(false);
  const [cancelling, setCancelling] = useState<string | null>(null);

  const fetchQueue = () => {
    fetch("/api/schedule")
      .then((res) => res.json())
      .then((data) => {
        setQueue(Array.isArray(data) ? data : []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  };

  useEffect(() => {
    fetchQueue();
  }, []);

  const handleCancelItem = async (id: string) => {
    setCancelling(id);
    try {
      await fetch(`/api/schedule/${id}`, { method: "DELETE" });
      setQueue((prev) => prev.map((item) =>
        item.id === id ? { ...item, status: "CANCELLED" } : item
      ));
    } finally {
      setCancelling(null);
    }
  };

  const handleBulkAction = async (action: "cancel" | "retry") => {
    setBulkAction(true);
    try {
      await fetch("/api/schedule/bulk", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action }),
      });
      fetchQueue();
    } finally {
      setBulkAction(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="w-5 h-5 border-2 border-purple-500/30 border-t-purple-500 rounded-full animate-spin" />
      </div>
    );
  }

  const statusConfig: Record<string, { bg: string; text: string; dot: string }> = {
    PENDING: { bg: "bg-amber-500/10 border-amber-500/20", text: "text-amber-400", dot: "bg-amber-400" },
    POSTING: { bg: "bg-blue-500/10 border-blue-500/20", text: "text-blue-400", dot: "bg-blue-400" },
    POSTED: { bg: "bg-emerald-500/10 border-emerald-500/20", text: "text-emerald-400", dot: "bg-emerald-400" },
    FAILED: { bg: "bg-red-500/10 border-red-500/20", text: "text-red-400", dot: "bg-red-400" },
    CANCELLED: { bg: "bg-white/5 border-white/10", text: "text-white/40", dot: "bg-white/40" },
  };

  const pendingCount = queue.filter((q) => q.status === "PENDING").length;
  const failedCount = queue.filter((q) => q.status === "FAILED").length;

  const groupedQueue = queue.reduce((acc, item) => {
    const date = new Date(item.scheduledFor).toLocaleDateString("en-US", {
      weekday: "long",
      month: "long",
      day: "numeric",
    });
    if (!acc[date]) acc[date] = [];
    acc[date].push(item);
    return acc;
  }, {} as Record<string, ScheduledPost[]>);

  return (
    <div className="min-h-screen bg-black text-white">
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-[-20%] left-[30%] w-[500px] h-[500px] rounded-full bg-purple-500/[0.03] blur-[100px]" />
      </div>

      <nav className="glass-nav sticky top-0 z-50 border-b border-white/[0.06]">
        <div className="max-w-[1120px] mx-auto px-6 h-12 flex items-center justify-between">
          <div className="flex items-center gap-8">
            <Link href="/dashboard" className="text-[15px] font-semibold tracking-tight opacity-90">
              🌸 Bloom
            </Link>
            <div className="hidden sm:flex items-center gap-6">
              <Link href="/dashboard" className="text-[13px] text-white/40 hover:text-white/70 transition-colors">Dashboard</Link>
              <Link href="/queue" className="text-[13px] text-white/80 font-medium">Queue</Link>
              <Link href="/activity" className="text-[13px] text-white/40 hover:text-white/70 transition-colors">Activity</Link>
              <Link href="/settings" className="text-[13px] text-white/40 hover:text-white/70 transition-colors">Settings</Link>
            </div>
          </div>
          <Link href="/upload" className="btn-primary !py-1.5 !px-4 !text-[13px] !rounded-full">New Post</Link>
        </div>
      </nav>

      <main className="relative max-w-[800px] mx-auto px-6 py-10">
        <div className="flex items-start justify-between mb-10">
          <div>
            <h1 className="text-[28px] font-bold tracking-tight mb-1">Queue</h1>
            <p className="text-[15px] text-white/40">
              {queue.length === 0 ? "Nothing scheduled" : `${queue.length} scheduled post${queue.length !== 1 ? "s" : ""}`}
            </p>
          </div>

          {/* Bulk Actions */}
          {(pendingCount > 0 || failedCount > 0) && (
            <div className="flex items-center gap-2">
              {failedCount > 0 && (
                <button
                  onClick={() => handleBulkAction("retry")}
                  disabled={bulkAction}
                  className="flex items-center gap-1.5 text-[13px] font-medium text-amber-400 hover:text-amber-300 px-3 py-1.5 rounded-lg bg-amber-500/10 border border-amber-500/20 transition-colors"
                >
                  {bulkAction ? (
                    <div className="w-3 h-3 border-2 border-amber-400/30 border-t-amber-400 rounded-full animate-spin" />
                  ) : (
                    <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0l3.181 3.183a8.25 8.25 0 0013.803-3.7M4.031 9.865a8.25 8.25 0 0113.803-3.7l3.181 3.182" />
                    </svg>
                  )}
                  Retry All ({failedCount})
                </button>
              )}
              {pendingCount > 0 && (
                <button
                  onClick={() => {
                    if (confirm(`Cancel all ${pendingCount} pending posts?`)) {
                      handleBulkAction("cancel");
                    }
                  }}
                  disabled={bulkAction}
                  className="flex items-center gap-1.5 text-[13px] font-medium text-red-400/60 hover:text-red-400 px-3 py-1.5 rounded-lg transition-colors"
                >
                  Cancel All ({pendingCount})
                </button>
              )}
            </div>
          )}
        </div>

        {queue.length === 0 ? (
          <div className="relative rounded-2xl border border-white/[0.06] bg-white/[0.02] py-24 px-8 text-center overflow-hidden animate-fade-in">
            <div className="absolute inset-0 bg-gradient-to-b from-purple-500/[0.02] to-transparent pointer-events-none" />
            <div className="relative">
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-white/[0.04] border border-white/[0.06] mb-6">
                <span className="text-3xl">📅</span>
              </div>
              <h2 className="text-[21px] font-semibold tracking-tight mb-2">Queue is empty</h2>
              <p className="text-[15px] text-white/30 mb-8 max-w-sm mx-auto">
                Schedule posts to see them here. They&apos;ll bloom at the perfect moment.
              </p>
              <Link href="/upload" className="btn-primary glow-sm">Create Post</Link>
            </div>
          </div>
        ) : (
          <div className="space-y-10 animate-fade-in">
            {Object.entries(groupedQueue).map(([date, items]) => (
              <div key={date}>
                <h2 className="text-[13px] font-semibold text-white/40 uppercase tracking-[0.08em] mb-4">
                  {date}
                </h2>
                <div className="space-y-2">
                  {items.map((item) => {
                    const pcfg = PLATFORM_CONFIGS[item.platform.platformType];
                    const sc = statusConfig[item.status] || statusConfig.CANCELLED;
                    const isCancelling = cancelling === item.id;

                    return (
                      <div
                        key={item.id}
                        className="group rounded-2xl border border-white/[0.06] bg-white/[0.02] hover:bg-white/[0.04] hover:border-white/[0.1] transition-all duration-300 p-5 flex items-center gap-5"
                      >
                        {/* Platform icon */}
                        <div className="w-10 h-10 rounded-xl bg-white/[0.04] border border-white/[0.06] flex items-center justify-center text-lg flex-shrink-0">
                          {pcfg?.icon || "📱"}
                        </div>

                        {/* Content */}
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2.5 mb-1">
                            <Link
                              href={`/post/${item.post.id}`}
                              className="text-[15px] font-medium truncate hover:text-purple-300 transition-colors"
                            >
                              {pcfg?.name || item.platform.platformType}
                            </Link>
                            <span className={`inline-flex items-center gap-1.5 text-[11px] font-medium px-2 py-0.5 rounded-full border ${sc.bg} ${sc.text}`}>
                              <span className={`w-1 h-1 rounded-full ${sc.dot}`} />
                              {item.status}
                            </span>
                          </div>
                          <p className="text-[13px] text-white/30 truncate">
                            {item.caption || item.post.title || "No caption"}
                          </p>
                          {item.errorMessage && (
                            <p className="text-[12px] text-red-400/60 mt-1 truncate">{item.errorMessage}</p>
                          )}
                        </div>

                        {/* Time + Actions */}
                        <div className="flex items-center gap-3 flex-shrink-0">
                          <div className="text-right">
                            <div className="text-[15px] font-medium tabular-nums">
                              {new Date(item.scheduledFor).toLocaleTimeString([], {
                                hour: "2-digit",
                                minute: "2-digit",
                              })}
                            </div>
                          </div>

                          {item.status === "PENDING" && (
                            <button
                              onClick={() => handleCancelItem(item.id)}
                              disabled={isCancelling}
                              className="opacity-0 group-hover:opacity-100 transition-opacity text-white/20 hover:text-red-400 p-1"
                              title="Cancel"
                            >
                              {isCancelling ? (
                                <div className="w-4 h-4 border-2 border-red-400/30 border-t-red-400 rounded-full animate-spin" />
                              ) : (
                                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                                </svg>
                              )}
                            </button>
                          )}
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
