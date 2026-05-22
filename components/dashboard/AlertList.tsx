import { AlertCircle, CheckCircle2, Info } from "lucide-react";

import type { AlertSeverity, DashboardAlert } from "@/types/metrics";

type AlertListProps = {
  alerts: DashboardAlert[];
};

const severityConfig: Record<AlertSeverity, { label: string; className: string; icon: typeof Info }> = {
  info: {
    label: "Info",
    className: "border-cyan-300/20 bg-cyan-300/10 text-cyan-200",
    icon: Info,
  },
  warning: {
    label: "Warning",
    className: "border-amber-300/25 bg-amber-300/10 text-amber-200",
    icon: AlertCircle,
  },
  critical: {
    label: "Critical",
    className: "border-rose-300/25 bg-rose-300/10 text-rose-200",
    icon: AlertCircle,
  },
};

export function AlertList({ alerts }: AlertListProps) {
  if (alerts.length === 0) {
    return (
      <div className="flex items-center gap-2 rounded-lg border border-emerald-300/15 bg-emerald-300/10 p-3 text-sm text-emerald-100">
        <CheckCircle2 className="size-4" aria-hidden />
        No hay alertas registradas.
      </div>
    );
  }

  return (
    <div className="grid gap-3">
      {alerts.map((alert) => {
        const severity = severityConfig[alert.severity];
        const Icon = severity.icon;

        return (
          <article key={alert.id} className="flex flex-col gap-3 rounded-lg border border-white/10 bg-slate-950/35 p-3 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <h3 className="text-sm font-semibold text-white">{alert.title}</h3>
              <p className="mt-1 text-sm text-slate-400">{alert.message}</p>
            </div>
            <span className={`inline-flex w-fit items-center gap-1 rounded-lg border px-2 py-1 text-xs font-medium ${severity.className}`}>
              <Icon className="size-3.5" aria-hidden />
              {severity.label}
            </span>
          </article>
        );
      })}
    </div>
  );
}
