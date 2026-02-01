import { Skeleton } from "@/components/skeleton";

export default function CalendarLoading() {
  return (
    <div className="min-h-screen bg-black text-white">
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-[-20%] left-[40%] w-[600px] h-[600px] rounded-full bg-purple-500/[0.04] blur-[100px]" />
      </div>

      <nav className="glass-nav sticky top-0 z-50 border-b border-white/[0.06]">
        <div className="max-w-[1120px] mx-auto px-4 sm:px-6 h-12 flex items-center">
          <span className="text-[15px] font-semibold tracking-tight opacity-90">🌸 Bloom</span>
        </div>
      </nav>

      <main className="relative max-w-[1120px] mx-auto px-4 sm:px-6 py-10 space-y-8">
        <div className="space-y-2">
          <Skeleton className="h-8 w-28" />
          <Skeleton className="h-4 w-64" />
        </div>
        <div className="grid grid-cols-7 gap-2">
          {Array.from({ length: 7 }).map((_, i) => (
            <Skeleton key={i} className="h-[120px] rounded-2xl" />
          ))}
        </div>
      </main>
    </div>
  );
}
