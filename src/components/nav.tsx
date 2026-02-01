"use client";

import Link from "next/link";
import { useState } from "react";
import { ThemeToggle } from "./theme-toggle";

interface NavProps {
  active?: "dashboard" | "queue" | "activity" | "analytics" | "calendar" | "settings" | "upload";
}

const navItems = [
  { href: "/dashboard", label: "Dashboard", key: "dashboard" },
  { href: "/queue", label: "Queue", key: "queue" },
  { href: "/activity", label: "Activity", key: "activity" },
  { href: "/analytics", label: "Analytics", key: "analytics" },
  { href: "/calendar", label: "Calendar", key: "calendar" },
  { href: "/settings", label: "Settings", key: "settings" },
];

export default function Nav({ active }: NavProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <nav className="glass-nav sticky top-0 z-50 border-b border-white/[0.06] dark:border-white/[0.06] light:border-gray-200">
      <div className="max-w-[1120px] mx-auto px-4 sm:px-6 h-12 flex items-center justify-between">
        <div className="flex items-center gap-4 sm:gap-8">
          <Link href="/dashboard" className="text-[15px] font-semibold tracking-tight opacity-90 min-w-0 flex-shrink-0">
            🌸 Bloom
          </Link>

          {/* Desktop nav */}
          <div className="hidden md:flex items-center gap-4 lg:gap-6">
            {navItems.map((item) => (
              <Link
                key={item.key}
                href={item.href}
                className={`text-[13px] transition-colors whitespace-nowrap ${
                  active === item.key
                    ? "text-white/80 dark:text-white/80 font-medium"
                    : "text-white/40 dark:text-white/40 hover:text-white/70 dark:hover:text-white/70"
                }`}
              >
                {item.label}
              </Link>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-2 sm:gap-3">
          <ThemeToggle />
          <Link
            href="/upload"
            className="btn-primary !py-1.5 !px-3 sm:!px-4 !text-[12px] sm:!text-[13px] !rounded-full"
          >
            <span className="hidden sm:inline">New Post</span>
            <span className="sm:hidden">+</span>
          </Link>

          {/* Mobile hamburger */}
          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            className="md:hidden flex items-center justify-center w-10 h-10 min-w-[44px] min-h-[44px] rounded-lg text-white/40 hover:text-white/70 hover:bg-white/[0.06] transition-all"
            aria-label="Toggle menu"
          >
            {mobileOpen ? (
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            ) : (
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 9h16.5m-16.5 6.75h16.5" />
              </svg>
            )}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {mobileOpen && (
        <div className="md:hidden border-t border-white/[0.06] bg-black/95 backdrop-blur-xl">
          <div className="px-4 sm:px-6 py-3 space-y-1">
            {navItems.map((item) => (
              <Link
                key={item.key}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={`block py-3 min-h-[44px] flex items-center text-[15px] font-medium transition-colors ${
                  active === item.key
                    ? "text-white"
                    : "text-white/40"
                }`}
              >
                {item.label}
              </Link>
            ))}
          </div>
        </div>
      )}
    </nav>
  );
}
