"use client";

import { useRouter, useParams } from "next/navigation";
import { useEffect, useState } from "react";
import Link from "next/link";

interface Platform {
  id: string;
  platformType: string;
  isConnected: boolean;
  displayName: string | null;
}

const platformMeta: Record<string, { name: string; icon: string; accent: string }> = {
  YOUTUBE: { name: "YouTube Shorts", icon: "▶️", accent: "border-red-500/30 bg-red-500/[0.08]" },
  INSTAGRAM: { name: "Instagram Reels", icon: "📸", accent: "border-pink-500/30 bg-pink-500/[0.08]" },
  TIKTOK: { name: "TikTok", icon: "🎵", accent: "border-cyan-500/30 bg-cyan-500/[0.08]" },
};

export default function SchedulePost() {
  const router = useRouter();
  const params = useParams();
  const postId = params.id as string;

  const [platforms, setPlatforms] = useState<Platform[]>([]);
  const [selectedPlatforms, setSelectedPlatforms] = useState<Set<string>>(new Set());
  const [caption, setCaption] = useState("");
  const [scheduledFor, setScheduledFor] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetch("/api/platforms")
      .then((res) => res.json())
      .then((data) => {
        setPlatforms(Array.isArray(data) ? data : []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const togglePlatform = (platformId: string) => {
    const updated = new Set(selectedPlatforms);
    if (updated.has(platformId)) updated.delete(platformId);
    else updated.add(platformId);
    setSelectedPlatforms(updated);
  };

  const handleSchedule = async () => {
    if (selectedPlatforms.size === 0 || !scheduledFor) return;
    setSubmitting(true);

    try {
      const promises = Array.from(selectedPlatforms).map((platformId) =>
        fetch("/api/schedule", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            postId,
            platformId,
            scheduledFor: new Date(scheduledFor).toISOString(),
            caption,
          }),
        })
      );
      await Promise.all(promises);
      router.push("/queue");
    } catch (err) {
      console.error("Scheduling failed:", err);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="w-5 h-5 border-2 border-purple-500/30 border-t-purple-500 rounded-full animate-spin" />
      </div>
    );
  }

  const connected = platforms.filter((p) => p.isConnected);

  return (
    <div className="min-h-screen bg-black text-white">
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-[10%] left-1/2 -translate-x-1/2 w-[500px] h-[500px] rounded-full bg-purple-500/[0.04] blur-[100px]" />
      </div>

      <nav className="glass-nav sticky top-0 z-50 border-b border-white/[0.06]">
        <div className="max-w-[680px] mx-auto px-6 h-12 flex items-center gap-4">
          <Link href="/dashboard" className="flex items-center gap-2 text-[13px] text-white/40 hover:text-white/70 transition-colors">
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5L3 12m0 0l7.5-7.5M3 12h18" />
            </svg>
            Dashboard
          </Link>
          <div className="h-4 w-px bg-white/10" />
          <span className="text-[13px] font-medium text-white/80">Schedule Post</span>
        </div>
      </nav>

      <main className="relative max-w-[680px] mx-auto px-6 py-10 space-y-8">
        <div className="animate-fade-in">
          <h1 className="text-[28px] font-bold tracking-tight mb-2">Schedule Post</h1>
          <p className="text-[15px] text-white/40">Choose where and when to publish.</p>
        </div>

        {/* Platforms */}
        <div className="animate-fade-in stagger-1">
          <label className="block text-[13px] font-medium text-white/50 mb-3 tracking-tight">Platforms</label>
          {connected.length === 0 ? (
            <div className="rounded-2xl border border-white/[0.06] bg-white/[0.02] p-8 text-center">
              <p className="text-[15px] text-white/40 mb-2">No platforms connected yet.</p>
              <Link href="/dashboard" className="text-[13px] text-purple-400 hover:text-purple-300">
                Connect accounts →
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3">
              {connected.map((platform) => {
                const meta = platformMeta[platform.platformType] || { name: platform.platformType, icon: "📱", accent: "" };
                const isSelected = selectedPlatforms.has(platform.id);
                return (
                  <button
                    key={platform.id}
                    onClick={() => togglePlatform(platform.id)}
                    className={`p-4 rounded-xl border transition-all duration-200 text-left ${
                      isSelected
                        ? `${meta.accent} border-purple-500/40`
                        : "border-white/[0.06] bg-white/[0.02] hover:bg-white/[0.04]"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <span className="text-xl">{meta.icon}</span>
                      <div>
                        <div className="text-[14px] font-medium">{meta.name}</div>
                        {platform.displayName && (
                          <div className="text-[12px] text-white/30">{platform.displayName}</div>
                        )}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Caption */}
        <div className="animate-fade-in stagger-2">
          <label className="block text-[13px] font-medium text-white/50 mb-2.5 tracking-tight">Caption</label>
          <textarea
            value={caption}
            onChange={(e) => setCaption(e.target.value)}
            placeholder="Write your caption..."
            className="input min-h-[120px] resize-y !rounded-xl"
          />
          <p className="text-[12px] text-white/20 mt-2">{caption.length} characters</p>
        </div>

        {/* Schedule Time */}
        <div className="animate-fade-in stagger-3">
          <label className="block text-[13px] font-medium text-white/50 mb-2.5 tracking-tight">Schedule For</label>
          <input
            type="datetime-local"
            value={scheduledFor}
            onChange={(e) => setScheduledFor(e.target.value)}
            className="input !rounded-xl"
          />
        </div>

        {/* Submit */}
        <div className="animate-fade-in stagger-4 pt-4">
          <button
            onClick={handleSchedule}
            disabled={submitting || selectedPlatforms.size === 0 || !scheduledFor}
            className={`w-full py-4 rounded-2xl font-semibold text-[17px] tracking-tight transition-all duration-300 ${
              submitting || selectedPlatforms.size === 0 || !scheduledFor
                ? "bg-white/[0.04] text-white/20 cursor-not-allowed border border-white/[0.06]"
                : "bg-gradient-to-r from-purple-600 to-violet-600 text-white glow hover:shadow-[0_4px_40px_rgba(168,85,247,0.4)] hover:scale-[1.01] active:scale-[0.99]"
            }`}
          >
            {submitting
              ? "Scheduling..."
              : `Schedule to ${selectedPlatforms.size} platform${selectedPlatforms.size !== 1 ? "s" : ""}`}
          </button>
        </div>
      </main>
    </div>
  );
}
