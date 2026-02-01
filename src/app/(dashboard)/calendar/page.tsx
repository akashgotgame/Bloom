"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Nav from "@/components/nav";
import { EmptyState } from "@/components/empty-state";

interface ScheduledPost {
  id: string;
  scheduledFor: string;
  caption: string | null;
  status: string;
  post: {
    id: string;
    title: string | null;
    contentType: string;
  };
  platform: {
    platformType: string;
    displayName: string | null;
  };
}

const platformMeta: Record<string, { name: string; icon: string; color: string; bg: string; dot: string }> = {
  YOUTUBE: { name: "YouTube", icon: "▶️", color: "text-red-400", bg: "bg-red-500/10", dot: "bg-red-400" },
  INSTAGRAM: { name: "Instagram", icon: "📸", color: "text-pink-400", bg: "bg-pink-500/10", dot: "bg-pink-400" },
  TIKTOK: { name: "TikTok", icon: "🎵", color: "text-cyan-400", bg: "bg-cyan-500/10", dot: "bg-cyan-400" },
};

const statusColors: Record<string, string> = {
  PENDING: "border-l-amber-400",
  POSTING: "border-l-blue-400",
  POSTED: "border-l-emerald-400",
  FAILED: "border-l-red-400",
  CANCELLED: "border-l-white/20",
};

type ViewMode = "week" | "month";

export default function CalendarPage() {
  const [posts, setPosts] = useState<ScheduledPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState<ViewMode>("week");
  const [currentDate, setCurrentDate] = useState(new Date());

  useEffect(() => {
    fetch("/api/schedule")
      .then((r) => r.json())
      .then((data) => {
        setPosts(Array.isArray(data) ? data : []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const navigateDate = (direction: number) => {
    const newDate = new Date(currentDate);
    if (viewMode === "week") {
      newDate.setDate(newDate.getDate() + direction * 7);
    } else {
      newDate.setMonth(newDate.getMonth() + direction);
    }
    setCurrentDate(newDate);
  };

  const goToToday = () => setCurrentDate(new Date());

  if (loading) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="w-5 h-5 border-2 border-purple-500/30 border-t-purple-500 rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black text-white">
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-[-20%] left-[40%] w-[600px] h-[600px] rounded-full bg-purple-500/[0.04] blur-[100px]" />
      </div>

      <Nav active="calendar" />

      <main className="relative max-w-[1120px] mx-auto px-4 sm:px-6 py-10 space-y-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 animate-fade-in">
          <div>
            <h1 className="text-[28px] font-bold tracking-tight mb-1">Calendar</h1>
            <p className="text-[15px] text-white/40">
              View and manage your scheduled content.
            </p>
          </div>

          <div className="flex items-center gap-2">
            {/* View Toggle */}
            <div className="flex items-center rounded-xl border border-white/[0.06] overflow-hidden">
              <button
                onClick={() => setViewMode("week")}
                className={`px-3 py-1.5 text-[13px] font-medium transition-colors min-h-[44px] ${
                  viewMode === "week"
                    ? "bg-purple-500/10 text-purple-300"
                    : "text-white/30 hover:text-white/50"
                }`}
              >
                Week
              </button>
              <button
                onClick={() => setViewMode("month")}
                className={`px-3 py-1.5 text-[13px] font-medium transition-colors min-h-[44px] ${
                  viewMode === "month"
                    ? "bg-purple-500/10 text-purple-300"
                    : "text-white/30 hover:text-white/50"
                }`}
              >
                Month
              </button>
            </div>

            {/* Navigation */}
            <div className="flex items-center gap-1">
              <button
                onClick={() => navigateDate(-1)}
                className="w-10 h-10 min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl border border-white/[0.06] text-white/40 hover:text-white/70 hover:bg-white/[0.04] transition-all"
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5L8.25 12l7.5-7.5" />
                </svg>
              </button>
              <button
                onClick={goToToday}
                className="px-3 py-1.5 min-h-[44px] text-[13px] font-medium text-white/40 hover:text-white/70 rounded-xl border border-white/[0.06] hover:bg-white/[0.04] transition-all"
              >
                Today
              </button>
              <button
                onClick={() => navigateDate(1)}
                className="w-10 h-10 min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl border border-white/[0.06] text-white/40 hover:text-white/70 hover:bg-white/[0.04] transition-all"
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5" />
                </svg>
              </button>
            </div>
          </div>
        </div>

        {/* Date Header */}
        <div className="text-[17px] font-semibold text-white/60 animate-fade-in stagger-1">
          {viewMode === "week"
            ? getWeekLabel(currentDate)
            : currentDate.toLocaleDateString("en-US", { month: "long", year: "numeric" })}
        </div>

        {/* Calendar Grid */}
        <div className="animate-fade-in stagger-2">
          {viewMode === "week" ? (
            <WeekView posts={posts} currentDate={currentDate} />
          ) : (
            <MonthView posts={posts} currentDate={currentDate} />
          )}
        </div>

        {/* Legend */}
        <div className="flex flex-wrap items-center gap-4 text-[12px] text-white/30 animate-fade-in stagger-3">
          {Object.entries(platformMeta).map(([key, meta]) => (
            <div key={key} className="flex items-center gap-1.5">
              <div className={`w-2.5 h-2.5 rounded-full ${meta.dot}`} />
              <span>{meta.name}</span>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}

function WeekView({ posts, currentDate }: { posts: ScheduledPost[]; currentDate: Date }) {
  const days = getWeekDays(currentDate);
  const today = new Date().toDateString();

  return (
    <div className="grid grid-cols-1 sm:grid-cols-7 gap-2">
      {days.map((day) => {
        const dateStr = day.toDateString();
        const isToday = dateStr === today;
        const dayPosts = posts.filter(
          (p) => new Date(p.scheduledFor).toDateString() === dateStr
        );

        return (
          <div
            key={dateStr}
            className={`rounded-2xl border p-3 sm:p-4 min-h-[120px] transition-all ${
              isToday
                ? "border-purple-500/30 bg-purple-500/[0.04]"
                : "border-white/[0.06] bg-white/[0.02] hover:bg-white/[0.04]"
            }`}
          >
            <div className="flex items-center justify-between mb-3">
              <div>
                <div className="text-[11px] text-white/30 uppercase tracking-wider">
                  {day.toLocaleDateString("en-US", { weekday: "short" })}
                </div>
                <div className={`text-[20px] font-bold ${isToday ? "text-purple-400" : "text-white/70"}`}>
                  {day.getDate()}
                </div>
              </div>
              <Link
                href={`/upload`}
                className="w-7 h-7 min-w-[44px] min-h-[44px] flex items-center justify-center rounded-lg text-white/20 hover:text-purple-400 hover:bg-purple-500/[0.06] transition-all"
                title="Schedule new post"
              >
                <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
                </svg>
              </Link>
            </div>
            <div className="space-y-1.5">
              {dayPosts.map((post) => (
                <CalendarEvent key={post.id} post={post} compact />
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}

function MonthView({ posts, currentDate }: { posts: ScheduledPost[]; currentDate: Date }) {
  const days = getMonthDays(currentDate);
  const today = new Date().toDateString();
  const currentMonth = currentDate.getMonth();

  return (
    <div>
      {/* Day headers */}
      <div className="hidden sm:grid grid-cols-7 gap-2 mb-2">
        {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d) => (
          <div key={d} className="text-[11px] text-white/25 uppercase tracking-wider text-center py-2">
            {d}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-7 gap-1 sm:gap-2">
        {days.map((day, idx) => {
          const dateStr = day.toDateString();
          const isToday = dateStr === today;
          const isCurrentMonth = day.getMonth() === currentMonth;
          const dayPosts = posts.filter(
            (p) => new Date(p.scheduledFor).toDateString() === dateStr
          );

          return (
            <div
              key={idx}
              className={`rounded-xl border p-2 min-h-[80px] sm:min-h-[100px] transition-all ${
                isToday
                  ? "border-purple-500/30 bg-purple-500/[0.04]"
                  : isCurrentMonth
                  ? "border-white/[0.04] bg-white/[0.01] hover:bg-white/[0.03]"
                  : "border-transparent bg-transparent opacity-30"
              }`}
            >
              <div className={`text-[13px] font-medium mb-1 ${
                isToday ? "text-purple-400" : isCurrentMonth ? "text-white/50" : "text-white/20"
              }`}>
                {day.getDate()}
              </div>
              <div className="space-y-1">
                {dayPosts.slice(0, 3).map((post) => (
                  <CalendarEvent key={post.id} post={post} compact />
                ))}
                {dayPosts.length > 3 && (
                  <div className="text-[10px] text-white/25">+{dayPosts.length - 3} more</div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function CalendarEvent({ post, compact }: { post: ScheduledPost; compact?: boolean }) {
  const meta = platformMeta[post.platform.platformType];
  const statusBorder = statusColors[post.status] || "border-l-white/20";

  return (
    <Link
      href={`/post/${post.post.id}`}
      className={`block rounded-lg border-l-2 ${statusBorder} ${
        meta?.bg || "bg-white/5"
      } px-2 py-1 hover:opacity-80 transition-opacity`}
    >
      <div className="flex items-center gap-1">
        <span className="text-[10px]">{meta?.icon || "📱"}</span>
        <span className="text-[10px] text-white/50 truncate">
          {compact
            ? new Date(post.scheduledFor).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
            : post.caption?.slice(0, 30) || post.post.title || "Untitled"}
        </span>
      </div>
    </Link>
  );
}

// Helpers
function getWeekDays(date: Date): Date[] {
  const start = new Date(date);
  start.setDate(start.getDate() - start.getDay());
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(start);
    d.setDate(d.getDate() + i);
    return d;
  });
}

function getWeekLabel(date: Date): string {
  const days = getWeekDays(date);
  const start = days[0];
  const end = days[6];
  const opts: Intl.DateTimeFormatOptions = { month: "short", day: "numeric" };
  return `${start.toLocaleDateString("en-US", opts)} — ${end.toLocaleDateString("en-US", { ...opts, year: "numeric" })}`;
}

function getMonthDays(date: Date): Date[] {
  const year = date.getFullYear();
  const month = date.getMonth();
  const firstDay = new Date(year, month, 1);
  const lastDay = new Date(year, month + 1, 0);

  const days: Date[] = [];

  // Pad start
  for (let i = firstDay.getDay() - 1; i >= 0; i--) {
    const d = new Date(year, month, -i);
    days.push(d);
  }

  // Month days
  for (let i = 1; i <= lastDay.getDate(); i++) {
    days.push(new Date(year, month, i));
  }

  // Pad end to complete the grid
  const remaining = 7 - (days.length % 7);
  if (remaining < 7) {
    for (let i = 1; i <= remaining; i++) {
      days.push(new Date(year, month + 1, i));
    }
  }

  return days;
}
