"use client";

import { useSession, signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

const PLATFORMS = [
  { name: "YouTube", icon: "▶️", color: "#FF0000" },
  { name: "Instagram", icon: "📷", color: "#E1306C" },
  { name: "TikTok", icon: "🎵", color: "#00F2EA" },
];

const FEATURES = [
  {
    icon: "📤",
    title: "One Upload, Every Platform",
    desc: "Drop your video once. Bloom auto-formats for YouTube Shorts, Instagram Reels, and TikTok — captions, hashtags, and aspect ratios handled.",
    gradient: "from-purple-500/20 to-violet-600/10",
  },
  {
    icon: "📅",
    title: "Smart Scheduling",
    desc: "Schedule posts for peak engagement times. Content calendar view shows your full week at a glance. Never miss a window.",
    gradient: "from-violet-500/20 to-indigo-600/10",
  },
  {
    icon: "📊",
    title: "Unified Analytics",
    desc: "See views, likes, and engagement from every platform in one dashboard. Know what's working without switching tabs.",
    gradient: "from-indigo-500/20 to-purple-600/10",
  },
  {
    icon: "⚡",
    title: "Queue & Retry",
    desc: "Failed upload? Bloom auto-retries. Bulk-manage your queue, cancel, reschedule, or retry everything with one click.",
    gradient: "from-purple-500/20 to-pink-600/10",
  },
  {
    icon: "✨",
    title: "AI Captions",
    desc: "Generate platform-optimized captions and hashtags with one click. Different tone for each platform, always on-brand.",
    gradient: "from-pink-500/20 to-purple-600/10",
  },
  {
    icon: "🔄",
    title: "Duplicate Detection",
    desc: "Bloom flags when you're about to repost the same content. Keep your feed fresh without tracking it yourself.",
    gradient: "from-purple-500/20 to-violet-600/10",
  },
];

const REPLACES = [
  { name: "Later", desc: "Scheduling" },
  { name: "Buffer", desc: "Multi-platform" },
  { name: "Hootsuite", desc: "Analytics" },
  { name: "Canva", desc: "Formatting" },
  { name: "Notion", desc: "Content Calendar" },
  { name: "ChatGPT", desc: "Caption Writing" },
];

const USE_CASES = [
  {
    icon: "🎤",
    title: "Solo Creators",
    desc: "Stop wasting time reformatting the same video three times. Upload once, post everywhere — get back to creating.",
  },
  {
    icon: "🏢",
    title: "Agencies",
    desc: "Manage multiple creators from one dashboard. Schedule weeks ahead, track performance across every platform.",
  },
  {
    icon: "📈",
    title: "Growing Brands",
    desc: "Consistent cross-platform presence without a social media team. Bloom handles distribution so you can focus on content.",
  },
];

function AnimatedCounter({ target, suffix = "" }: { target: number; suffix?: string }) {
  const [count, setCount] = useState(0);
  useEffect(() => {
    const duration = 2000;
    const steps = 60;
    const increment = target / steps;
    let current = 0;
    const timer = setInterval(() => {
      current += increment;
      if (current >= target) {
        setCount(target);
        clearInterval(timer);
      } else {
        setCount(Math.floor(current));
      }
    }, duration / steps);
    return () => clearInterval(timer);
  }, [target]);
  return <span>{count.toLocaleString()}{suffix}</span>;
}

export default function Home() {
  const { data: session, status } = useSession();
  const router = useRouter();

  useEffect(() => {
    if (status === "authenticated") {
      router.push("/dashboard");
    }
  }, [status, router]);

  const handleGetStarted = () => {
    router.push("/dashboard");
  };

  if (status === "loading") {
    return (
      <div className="min-h-screen flex items-center justify-center bg-black">
        <div className="w-8 h-8 border-2 border-purple-500/30 border-t-purple-500 rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-black text-white overflow-hidden">
      {/* ═══ AMBIENT GLOWS ═══ */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-[-40%] left-1/2 -translate-x-1/2 w-[1200px] h-[1200px] rounded-full bg-purple-600/[0.08] blur-[160px]" />
        <div className="absolute top-[30%] right-[-20%] w-[800px] h-[800px] rounded-full bg-violet-700/[0.06] blur-[140px]" />
        <div className="absolute bottom-[-10%] left-[-10%] w-[600px] h-[600px] rounded-full bg-indigo-600/[0.05] blur-[120px]" />
      </div>

      {/* ═══ NAV ═══ */}
      <nav className="fixed top-0 left-0 right-0 z-50 border-b border-white/[0.06]" style={{ background: "rgba(0,0,0,0.8)", backdropFilter: "blur(20px) saturate(180%)" }}>
        <div className="max-w-6xl mx-auto px-6 h-14 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <span className="text-2xl">🌸</span>
            <span className="text-lg font-bold tracking-tight">Bloom</span>
          </div>
          <div className="hidden md:flex items-center gap-8 text-sm text-white/50">
            <a href="#features" className="hover:text-white/80 transition-colors">Features</a>
            <a href="#how" className="hover:text-white/80 transition-colors">How It Works</a>
            <a href="#pricing" className="hover:text-white/80 transition-colors">Pricing</a>
          </div>
          <div className="flex items-center gap-3">
            <button onClick={() => signIn("discord")} className="text-sm text-white/50 hover:text-white/80 transition-colors hidden sm:block">
              Sign in
            </button>
            <button onClick={handleGetStarted} className="text-sm font-semibold px-5 py-2 rounded-full bg-purple-600 hover:bg-purple-500 transition-all hover:shadow-[0_0_20px_rgba(168,85,247,0.3)]">
              Get Started Free
            </button>
          </div>
        </div>
      </nav>

      {/* ═══ HERO ═══ */}
      <section className="relative pt-32 pb-8 px-6">
        <div className="max-w-4xl mx-auto text-center">
          {/* Badge */}
          <div className="animate-fade-in inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-purple-500/10 border border-purple-500/20 mb-8">
            <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
            <span className="text-xs font-medium text-purple-300 tracking-wide uppercase">Now in Beta</span>
          </div>

          <h1 className="animate-fade-in stagger-1 text-5xl sm:text-7xl md:text-8xl font-bold tracking-[-0.04em] leading-[0.9] mb-8">
            <span className="bg-gradient-to-b from-white via-white to-white/50 bg-clip-text text-transparent">
              Create once.
            </span>
            <br />
            <span className="bg-gradient-to-r from-purple-400 via-violet-400 to-fuchsia-400 bg-clip-text text-transparent">
              Bloom everywhere.
            </span>
          </h1>

          <p className="animate-fade-in stagger-2 text-lg sm:text-xl text-white/45 max-w-2xl mx-auto leading-relaxed mb-10">
            Upload your content once. Bloom pushes it to YouTube Shorts, Instagram Reels, 
            and TikTok — formatted perfectly for each platform.
          </p>

          <div className="animate-fade-in stagger-3 flex flex-col sm:flex-row items-center justify-center gap-4 mb-6">
            <button onClick={handleGetStarted} className="btn-primary text-lg px-10 py-4 glow group">
              Start Blooming
              <span className="group-hover:translate-x-1 transition-transform">→</span>
            </button>
            <button className="btn-secondary px-6 py-3">
              Watch Demo
            </button>
          </div>

          <p className="animate-fade-in stagger-4 text-xs text-white/25">
            Free to start · No credit card required
          </p>
        </div>
      </section>

      {/* ═══ STAT BAR ═══ */}
      <section className="relative py-8 px-6">
        <div className="max-w-4xl mx-auto">
          <div className="animate-fade-in stagger-4 flex flex-wrap items-center justify-center gap-8 sm:gap-16 py-6 px-8 rounded-2xl border border-white/[0.06]" style={{ background: "rgba(168,85,247,0.04)" }}>
            {[
              { value: 3, suffix: "", label: "Platforms Supported" },
              { value: 30, suffix: "+", label: "API Routes" },
              { value: 1, suffix: "", label: "Upload. Every Platform." },
            ].map((stat) => (
              <div key={stat.label} className="text-center">
                <div className="text-3xl sm:text-4xl font-bold bg-gradient-to-b from-white to-white/60 bg-clip-text text-transparent">
                  <AnimatedCounter target={stat.value} suffix={stat.suffix} />
                </div>
                <div className="text-xs text-white/35 mt-1 tracking-wide uppercase">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══ PLATFORM LOGOS ═══ */}
      <section className="py-12 px-6">
        <div className="max-w-4xl mx-auto text-center">
          <p className="text-sm text-white/30 mb-6 uppercase tracking-widest">Distribute to</p>
          <div className="flex items-center justify-center gap-10 sm:gap-16">
            {PLATFORMS.map((p) => (
              <div key={p.name} className="flex items-center gap-2 text-white/50 hover:text-white/80 transition-colors">
                <span className="text-2xl">{p.icon}</span>
                <span className="text-lg font-medium hidden sm:block">{p.name}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══ HOW IT WORKS ═══ */}
      <section id="how" className="relative py-24 px-6">
        {/* Section glow */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[400px] rounded-full bg-purple-600/[0.06] blur-[100px] pointer-events-none" />
        
        <div className="max-w-5xl mx-auto relative">
          <div className="text-center mb-16">
            <p className="text-sm text-purple-400 uppercase tracking-widest mb-3">How It Works</p>
            <h2 className="text-4xl sm:text-5xl font-bold tracking-[-0.03em]">
              Three steps to <span className="bg-gradient-to-r from-purple-400 to-violet-400 bg-clip-text text-transparent">everywhere</span>
            </h2>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {[
              {
                step: "01",
                icon: "📤",
                title: "Upload",
                desc: "Drag and drop your video. Bloom accepts any format — MP4, MOV, WebM — up to 500MB.",
              },
              {
                step: "02",
                icon: "⚙️",
                title: "Customize",
                desc: "Add your caption, pick platforms, set hashtags. Or let AI generate it all for you.",
              },
              {
                step: "03",
                icon: "🌸",
                title: "Bloom",
                desc: "Hit one button. Your content goes live everywhere — immediately or on your schedule.",
              },
            ].map((item, i) => (
              <div key={item.step} className="relative group">
                <div className="card h-full text-center py-10 px-6 hover:border-purple-500/20">
                  <div className="text-xs text-purple-400/60 font-mono mb-4">{item.step}</div>
                  <div className="text-4xl mb-5">{item.icon}</div>
                  <h3 className="text-xl font-bold tracking-tight mb-3">{item.title}</h3>
                  <p className="text-sm text-white/40 leading-relaxed">{item.desc}</p>
                </div>
                {i < 2 && (
                  <div className="hidden md:block absolute top-1/2 -right-3 w-6 text-white/10 text-2xl">→</div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══ FEATURES GRID ═══ */}
      <section id="features" className="relative py-24 px-6">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-16">
            <p className="text-sm text-purple-400 uppercase tracking-widest mb-3">Features</p>
            <h2 className="text-4xl sm:text-5xl font-bold tracking-[-0.03em] mb-4">
              Everything you need to <span className="bg-gradient-to-r from-purple-400 to-fuchsia-400 bg-clip-text text-transparent">grow</span>
            </h2>
            <p className="text-lg text-white/40 max-w-2xl mx-auto">
              Bloom handles the boring parts so you can focus on creating.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {FEATURES.map((f) => (
              <div key={f.title} className="group relative rounded-2xl border border-white/[0.06] p-7 transition-all duration-300 hover:border-purple-500/20 overflow-hidden" style={{ background: "rgba(255,255,255,0.02)" }}>
                {/* Hover glow */}
                <div className={`absolute inset-0 bg-gradient-to-br ${f.gradient} opacity-0 group-hover:opacity-100 transition-opacity duration-500`} />
                <div className="relative">
                  <div className="text-3xl mb-4">{f.icon}</div>
                  <h3 className="text-lg font-bold tracking-tight mb-2">{f.title}</h3>
                  <p className="text-sm text-white/40 leading-relaxed">{f.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══ REPLACES SECTION ═══ */}
      <section className="relative py-24 px-6">
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-purple-950/[0.08] to-transparent pointer-events-none" />
        <div className="max-w-4xl mx-auto relative text-center">
          <p className="text-sm text-purple-400 uppercase tracking-widest mb-3">All-in-One</p>
          <h2 className="text-4xl sm:text-5xl font-bold tracking-[-0.03em] mb-4">
            Bloom <span className="bg-gradient-to-r from-purple-400 to-violet-400 bg-clip-text text-transparent">replaces...</span>
          </h2>
          <p className="text-lg text-white/40 mb-12">
            Stop paying for 6 different tools. One platform, every workflow.
          </p>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
            {REPLACES.map((tool) => (
              <div key={tool.name} className="rounded-xl border border-white/[0.06] px-5 py-4 transition-all hover:border-red-500/20 group" style={{ background: "rgba(255,255,255,0.02)" }}>
                <div className="text-base font-semibold text-white/60 group-hover:text-red-400/60 transition-colors line-through decoration-red-400/40">
                  {tool.name}
                </div>
                <div className="text-xs text-white/25 mt-0.5">{tool.desc}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══ WHO IT'S FOR ═══ */}
      <section className="relative py-24 px-6">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-16">
            <p className="text-sm text-purple-400 uppercase tracking-widest mb-3">Built For</p>
            <h2 className="text-4xl sm:text-5xl font-bold tracking-[-0.03em]">
              Creators who <span className="bg-gradient-to-r from-purple-400 to-violet-400 bg-clip-text text-transparent">move fast</span>
            </h2>
          </div>

          <div className="grid md:grid-cols-3 gap-5">
            {USE_CASES.map((u, i) => (
              <div key={i} className="rounded-2xl border border-white/[0.06] p-7 transition-all hover:border-purple-500/15" style={{ background: "rgba(255,255,255,0.02)" }}>
                <div className="text-3xl mb-4">{u.icon}</div>
                <h3 className="text-lg font-bold tracking-tight mb-2">{u.title}</h3>
                <p className="text-sm text-white/40 leading-relaxed">{u.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══ CTA ═══ */}
      <section id="pricing" className="relative py-32 px-6">
        {/* Big glow behind CTA */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[500px] rounded-full bg-purple-600/[0.1] blur-[140px] pointer-events-none" />
        
        <div className="max-w-3xl mx-auto relative text-center">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-[22px] bg-gradient-to-b from-purple-500/20 to-purple-600/10 border border-purple-500/20 mb-8 animate-float">
            <span className="text-4xl">🌸</span>
          </div>

          <h2 className="text-4xl sm:text-6xl font-bold tracking-[-0.04em] leading-[0.95] mb-6">
            <span className="bg-gradient-to-b from-white to-white/60 bg-clip-text text-transparent">
              Ready to bloom?
            </span>
          </h2>

          <p className="text-lg text-white/40 max-w-xl mx-auto mb-10">
            One upload. Three platforms. Zero reformatting.
          </p>

          <button onClick={handleGetStarted} className="btn-primary text-lg px-12 py-4 glow group">
            Get Started Free
            <span className="group-hover:translate-x-1 transition-transform">→</span>
          </button>

          <div className="flex items-center justify-center gap-6 mt-8 text-xs text-white/25">
            <span>✓ YouTube Shorts</span>
            <span>✓ Instagram Reels</span>
            <span>✓ TikTok</span>
          </div>
        </div>
      </section>

      {/* ═══ FOOTER ═══ */}
      <footer className="border-t border-white/[0.06] py-10 px-6">
        <div className="max-w-5xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <span className="text-lg">🌸</span>
            <span className="text-sm font-semibold text-white/60">Bloom</span>
          </div>
          <div className="flex items-center gap-6 text-xs text-white/30">
            <a href="/terms" className="hover:text-white/50 transition-colors">Terms</a>
            <a href="/privacy" className="hover:text-white/50 transition-colors">Privacy</a>
            <span>© 2026</span>
          </div>
        </div>
      </footer>
    </main>
  );
}
