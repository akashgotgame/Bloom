import { UploadSkeleton } from "@/components/skeleton";

export default function UploadLoading() {
  return (
    <div className="min-h-screen bg-black text-white">
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-[10%] left-1/2 -translate-x-1/2 w-[500px] h-[500px] rounded-full bg-purple-500/[0.04] blur-[100px]" />
      </div>

      <nav className="glass-nav sticky top-0 z-50 border-b border-white/[0.06]">
        <div className="max-w-[680px] mx-auto px-4 sm:px-6 h-12 flex items-center">
          <span className="text-[15px] font-semibold tracking-tight opacity-90">🌸 Bloom</span>
        </div>
      </nav>

      <main className="relative max-w-[680px] mx-auto px-4 sm:px-6 py-10">
        <UploadSkeleton />
      </main>
    </div>
  );
}
