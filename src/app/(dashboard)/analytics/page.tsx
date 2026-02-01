"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Nav from "@/components/nav";
import { EmptyState } from "@/components/empty-state";
import dynamic from "next/dynamic";

// Lazy-load recharts to avoid SSR issues
const AnalyticsChart = dynamic(() => import("@/components/analytics-chart"), {
  ssr: false,
  loading: () => (
    <div className="h-[300px] rounded-2xl border border-white/[0.06] bg-white/[0.02] animate-pulse" />
  ),
});

interface Stats {
  totalPosts: number;
  published: number;
  scheduled: number;
  failed: number;
  drafts: number;
  platformBreakdown: Record<string, number>;
}

interface ActivityEvent {
  id: string;
  status: string;
  platform: string;
  updatedAt: string;
  postedAt: string | null;
}

const platformMeta: Record<string, { name: string; icon: string; color: string; hex: string }> = {
  YOUTUBE: { name: "YouTube", icon: "▶️", color: "text-red-400", hex: "#ef4444" },
  INSTAGRAM: { name: "Instagram", icon: "📸", color: "text-pink-400", hex: "#ec4899" },
  TIKTOK: { name: "TikTok", icon: "🎵", color: "text-cyan-400", hex: "#22d3ee" },
};

export default function AnalyticsPage() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [events, setEvents] = useState<ActivityEvent[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      fetch("/api/stats").then((r) => r.json()),
      fetch("/api/activity").then((r) => r.json()),
    ])
      .then(([statsData, activityData]) => {
        setStats(statsData);
        setEvents(Array.isArray(activityData) ? activityData : []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="w-5 h-5 border-2 border-purple-500/30 border-t-purple-500 rounded-full animate-spin" />
      </div>
    );
  }

  if (!stats || stats.totalPosts === 0) {
    return (
      <div className="min-h-screen bg-black text-white">
        <Nav active="analytics" />
        <main className="relative max-w-[1120px] mx-auto px-4 sm:px-6 py-10 space-y-8">
          <div className="animate-fade-in">
            <h1 className="text-[28px] font-bold tracking-tight mb-2">Analytics</h1>
            <p className="text-[15px] text-white/40">Track your content performance across platforms.</p>
          </div>
          <EmptyState
            icon="📊"
            title="No data yet"
            description="Start posting content to see your analytics here."
            actionLabel="Upload Content"
            actionHref="/upload"
          />
        </main>
      </div>
    );
  }

  // Calculate success/fail rate
  const totalPublishAttempts = stats.published + stats.failed;
  const successRate = totalPublishAttempts > 0
    ? Math.round((stats.published / totalPublishAttempts) * 100)
    : 0;

  // Build chart data — posts over time (last 14 days)
  const chartData = buildChartData(events);

  // Platform breakdown cards
  const platformEntries = Object.entries(stats.platformBreakdown || {});

  return (
    <div className="min-h-screen bg-black text-white">
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-[-20%] right-[-10%] w-[600px] h-[600px] rounded-full bg-purple-500/[0.04] blur-[100px]" />
      </div>

      <Nav active="analytics" />

      <main className="relative max-w-[1120px] mx-auto px-4 sm:px-6 py-10 space-y-10">
        <div className="animate-fade-in">
          <h1 className="text-[28px] font-bold tracking-tight mb-2">Analytics</h1>
          <p className="text-[15px] text-white/40">Track your content performance across platforms.</p>
        </div>

        {/* Overview Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 animate-fade-in stagger-1">
          <StatCard icon="📊" label="Total Posts" value={stats.totalPosts} color="text-purple-400" bg="bg-purple-500/10 border-purple-500/20" />
          <StatCard icon="✅" label="Published" value={stats.published} color="text-emerald-400" bg="bg-emerald-500/10 border-emerald-500/20" />
          <StatCard icon="📅" label="Scheduled" value={stats.scheduled} color="text-amber-400" bg="bg-amber-500/10 border-amber-500/20" />
          <StatCard
            icon="🎯"
            label="Success Rate"
            value={`${successRate}%`}
            color={successRate >= 80 ? "text-emerald-400" : successRate >= 50 ? "text-amber-400" : "text-red-400"}
            bg={successRate >= 80 ? "bg-emerald-500/10 border-emerald-500/20" : successRate >= 50 ? "bg-amber-500/10 border-amber-500/20" : "bg-red-500/10 border-red-500/20"}
          />
        </div>

        {/* Posts Over Time Chart */}
        {chartData.length > 0 && (
          <section className="animate-fade-in stagger-2">
            <h2 className="text-[13px] font-semibold text-white/40 uppercase tracking-[0.08em] mb-4">
              Posts Over Time (Last 14 Days)
            </h2>
            <div className="rounded-2xl border border-white/[0.06] bg-white/[0.02] p-4 sm:p-6">
              <AnalyticsChart data={chartData} />
            </div>
          </section>
        )}

        {/* Platform Breakdown */}
        <section className="animate-fade-in stagger-3">
          <h2 className="text-[13px] font-semibold text-white/40 uppercase tracking-[0.08em] mb-4">
            Platform Breakdown
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {["YOUTUBE", "INSTAGRAM", "TIKTOK"].map((platform) => {
              const meta = platformMeta[platform];
              const count = stats.platformBreakdown?.[platform] || 0;
              const platformEvents = events.filter((e) => e.platform === platform);
              const posted = platformEvents.filter((e) => e.status === "POSTED").length;
              const failed = platformEvents.filter((e) => e.status === "FAILED").length;
              const pending = platformEvents.filter((e) => e.status === "PENDING").length;

              return (
                <div
                  key={platform}
                  className="rounded-2xl border border-white/[0.06] bg-white/[0.02] p-6 hover:bg-white/[0.04] transition-all"
                >
                  <div className="flex items-center gap-3 mb-4">
                    <span className="text-2xl">{meta?.icon || "📱"}</span>
                    <span className={`text-[17px] font-semibold ${meta?.color || "text-white/50"}`}>
                      {meta?.name || platform}
                    </span>
                  </div>
                  <div className={`text-[36px] font-bold tracking-tight mb-4 ${meta?.color || "text-white"}`}>
                    {count}
                  </div>
                  <div className="space-y-1.5 text-[13px]">
                    <div className="flex items-center justify-between">
                      <span className="text-white/30">Published</span>
                      <span className="text-emerald-400 font-medium">{posted}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-white/30">Failed</span>
                      <span className="text-red-400 font-medium">{failed}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-white/30">Pending</span>
                      <span className="text-amber-400 font-medium">{pending}</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </main>
    </div>
  );
}

function StatCard({
  icon,
  label,
  value,
  color,
  bg,
}: {
  icon: string;
  label: string;
  value: string | number;
  color: string;
  bg: string;
}) {
  return (
    <div className={`rounded-2xl p-5 border ${bg} transition-all duration-300`}>
      <div className="flex items-center gap-2.5 mb-3">
        <span className="text-lg">{icon}</span>
        <span className="text-[12px] font-medium text-white/40 uppercase tracking-[0.06em]">
          {label}
        </span>
      </div>
      <div className={`text-[32px] font-bold tracking-tight ${color}`}>{value}</div>
    </div>
  );
}

function buildChartData(events: ActivityEvent[]) {
  const days = 14;
  const now = new Date();
  const data: { date: string; posts: number; success: number; failed: number }[] = [];

  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(now);
    d.setDate(d.getDate() - i);
    const dateStr = d.toISOString().split("T")[0];
    const label = d.toLocaleDateString("en-US", { month: "short", day: "numeric" });

    const dayEvents = events.filter((e) => {
      const eventDate = (e.postedAt || e.updatedAt).split("T")[0];
      return eventDate === dateStr;
    });

    data.push({
      date: label,
      posts: dayEvents.length,
      success: dayEvents.filter((e) => e.status === "POSTED").length,
      failed: dayEvents.filter((e) => e.status === "FAILED").length,
    });
  }

  return data;
}
