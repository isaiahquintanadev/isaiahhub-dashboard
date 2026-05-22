import { CheckCircle2, CircleAlert, CircleX } from "lucide-react";

import type { ServiceCheck } from "@/types/metrics";

type ServiceStatusCardProps = {
  service: ServiceCheck;
};

const statusConfig = {
  online: {
    label: "Online",
    className: "border-emerald-300/20 bg-emerald-300/10 text-emerald-200",
    icon: CheckCircle2,
  },
  degraded: {
    label: "Degradado",
    className: "border-amber-300/25 bg-amber-300/10 text-amber-200",
    icon: CircleAlert,
  },
  offline: {
    label: "Offline",
    className: "border-rose-300/25 bg-rose-300/10 text-rose-200",
    icon: CircleX,
  },
};

export function ServiceStatusCard({ service }: ServiceStatusCardProps) {
  const status = statusConfig[service.status];
  const Icon = status.icon;

  return (
    <article className="rounded-lg border border-white/10 bg-slate-950/35 p-3">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="truncate text-sm font-semibold text-white">{service.name}</h3>
          <p className="mt-1 line-clamp-2 text-sm text-slate-400">{service.detail}</p>
        </div>
        <span className={`inline-flex shrink-0 items-center gap-1 rounded-lg border px-2 py-1 text-xs font-medium ${status.className}`}>
          <Icon className="size-3.5" aria-hidden />
          {status.label}
        </span>
      </div>
    </article>
  );
}
