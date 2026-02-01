import { TableRowSkeleton, Skeleton } from "@/components/skeleton";

export default function ActivityLoading() {
  return (
    <div className="min-h-screen bg-black text-white">
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-[-20%] left-[20%] w-[500px] h-[500px] rounded-full bg-purple-500/[0.03] blur-[100px]" />
      </div>

      <nav className="glass-nav sticky top-0 z-50 border-b border-white/[0.06]">
        <div className="max-w-[1120px] mx-auto px-4 sm:px-6 h-12 flex items-center">
          <span className="text-[15px] font-semibold tracking-tight opacity-90">🌸 Bloom</span>
        </div>
      </nav>

      <main className="relative max-w-[900px] mx-auto px-4 sm:px-6 py-10 space-y-8">
        <div className="space-y-2">
          <Skeleton className="h-8 w-24" />
          <Skeleton className="h-4 w-64" />
        </div>

        {/* Filter tabs skeleton */}
        <div className="flex items-center gap-2">
          {Array.from({ length: 5 }).map((_, i) => (
            <Skeleton key={i} className="h-8 w-20 rounded-full" />
          ))}
        </div>

        {/* Event rows */}
        <div className="space-y-2">
          {Array.from({ length: 5 }).map((_, i) => (
            <TableRowSkeleton key={i} />
          ))}
        </div>
      </main>
    </div>
  );
}
