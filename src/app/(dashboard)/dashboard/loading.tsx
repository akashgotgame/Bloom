import { StatCardSkeleton, CardSkeleton } from "@/components/skeleton";

export default function DashboardLoading() {
  return (
    <div className="min-h-screen bg-black text-white">
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-[-20%] right-[-10%] w-[600px] h-[600px] rounded-full bg-purple-500/[0.04] blur-[100px]" />
      </div>

      <nav className="glass-nav sticky top-0 z-50 border-b border-white/[0.06]">
        <div className="max-w-[1120px] mx-auto px-4 sm:px-6 h-12 flex items-center">
          <span className="text-[15px] font-semibold tracking-tight opacity-90">🌸 Bloom</span>
        </div>
      </nav>

      <main className="relative max-w-[1120px] mx-auto px-4 sm:px-6 py-10 space-y-12">
        {/* Stats skeleton */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <StatCardSkeleton key={i} />
          ))}
        </div>

        {/* Platform cards skeleton */}
        <div>
          <div className="h-4 w-24 bg-white/[0.06] rounded mb-6 animate-pulse" />
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {Array.from({ length: 3 }).map((_, i) => (
              <CardSkeleton key={i} />
            ))}
          </div>
        </div>

        {/* Posts skeleton */}
        <div>
          <div className="h-4 w-28 bg-white/[0.06] rounded mb-6 animate-pulse" />
          <div className="space-y-2">
            {Array.from({ length: 3 }).map((_, i) => (
              <CardSkeleton key={i} />
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}
