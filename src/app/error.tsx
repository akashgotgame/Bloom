"use client";

import { useEffect } from "react";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Global error:", error);
  }, [error]);

  return (
    <div className="min-h-screen bg-black text-white flex items-center justify-center px-4">
      <div className="text-center max-w-md">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-red-500/10 border border-red-500/20 mb-6">
          <span className="text-3xl">💥</span>
        </div>
        <h2 className="text-[24px] font-bold tracking-tight mb-2">Something went wrong</h2>
        <p className="text-[15px] text-white/40 mb-8">
          An unexpected error occurred. Please try again.
        </p>
        <button
          onClick={reset}
          className="btn-primary glow-sm"
        >
          Try Again
        </button>
      </div>
    </div>
  );
}
