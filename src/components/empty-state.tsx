import Link from "next/link";

interface EmptyStateProps {
  icon: string;
  title: string;
  description: string;
  actionLabel?: string;
  actionHref?: string;
}

export function EmptyState({ icon, title, description, actionLabel, actionHref }: EmptyStateProps) {
  return (
    <div className="relative rounded-2xl border border-white/[0.06] bg-white/[0.02] py-20 px-8 text-center overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-b from-purple-500/[0.03] to-transparent pointer-events-none" />
      <div className="relative">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-white/[0.04] border border-white/[0.06] mb-6">
          <span className="text-3xl">{icon}</span>
        </div>
        <h3 className="text-[21px] font-semibold tracking-tight mb-2">{title}</h3>
        <p className="text-[15px] text-white/30 mb-8 max-w-sm mx-auto">{description}</p>
        {actionLabel && actionHref && (
          <Link href={actionHref} className="btn-primary glow-sm">
            {actionLabel}
          </Link>
        )}
      </div>
    </div>
  );
}
