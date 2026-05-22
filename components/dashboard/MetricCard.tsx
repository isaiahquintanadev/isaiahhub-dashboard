import type { LucideIcon } from "lucide-react";

type Tone = "cyan" | "blue" | "emerald" | "warning" | "slate";

type MetricCardProps = {
  title: string;
  value: string;
  detail: string;
  icon: LucideIcon;
  tone?: Tone;
  compact?: boolean;
};

const toneClasses: Record<Tone, string> = {
  cyan: "border-cyan-300/20 bg-cyan-300/10 text-cyan-200",
  blue: "border-blue-300/20 bg-blue-300/10 text-blue-200",
  emerald: "border-emerald-300/20 bg-emerald-300/10 text-emerald-200",
  warning: "border-amber-300/25 bg-amber-300/10 text-amber-200",
  slate: "border-slate-300/15 bg-slate-300/10 text-slate-200",
};

export function MetricCard({ title, value, detail, icon: Icon, tone = "slate", compact = false }: MetricCardProps) {
  return (
    <article className="rounded-lg border border-white/10 bg-white/[0.045] p-4 shadow-xl shadow-black/10 backdrop-blur">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-slate-400">{title}</p>
          <p className={compact ? "mt-2 text-2xl font-semibold text-white" : "mt-3 text-4xl font-semibold text-white"}>{value}</p>
        </div>
        <div className={`flex size-10 shrink-0 items-center justify-center rounded-lg border ${toneClasses[tone]}`}>
          <Icon className="size-5" aria-hidden />
        </div>
      </div>
      <p className="mt-3 min-h-5 text-sm text-slate-400">{detail}</p>
    </article>
  );
}
