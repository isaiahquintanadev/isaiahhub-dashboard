import type { LucideIcon } from "lucide-react";

type DiskUsageCardProps = {
  title: string;
  usedPercent: number;
  usedGb: number;
  totalGb: number;
  icon: LucideIcon;
};

export function DiskUsageCard({ title, usedPercent, usedGb, totalGb, icon: Icon }: DiskUsageCardProps) {
  const isWarning = usedPercent >= 80;

  return (
    <article className="rounded-lg border border-white/10 bg-white/[0.045] p-4 shadow-xl shadow-black/10 backdrop-blur">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-slate-400">{title}</p>
          <p className="mt-3 text-3xl font-semibold text-white">{Math.round(usedPercent)}%</p>
        </div>
        <div className={`flex size-10 items-center justify-center rounded-lg border ${isWarning ? "border-amber-300/25 bg-amber-300/10 text-amber-200" : "border-cyan-300/20 bg-cyan-300/10 text-cyan-200"}`}>
          <Icon className="size-5" aria-hidden />
        </div>
      </div>
      <div className="mt-4 h-2 overflow-hidden rounded-full bg-slate-800">
        <div
          className={isWarning ? "h-full rounded-full bg-amber-300" : "h-full rounded-full bg-cyan-300"}
          style={{ width: `${Math.min(usedPercent, 100)}%` }}
        />
      </div>
      <p className="mt-3 text-sm text-slate-400">
        {usedGb.toFixed(1)} GB usados de {totalGb.toFixed(1)} GB
      </p>
    </article>
  );
}
