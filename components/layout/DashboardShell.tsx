import { Activity, Server } from "lucide-react";

import { config } from "@/lib/config";
import { formatTime } from "@/lib/format";
import type { MetricsMode } from "@/types/metrics";

type DashboardShellProps = {
  children: React.ReactNode;
  mode: MetricsMode;
  updatedAt: string;
  summary: {
    title: string;
    description: string;
  };
};

export function DashboardShell({ children, mode, updatedAt, summary }: DashboardShellProps) {
  return (
    <main className="min-h-screen overflow-hidden bg-[radial-gradient(circle_at_top_left,rgba(14,165,233,0.20),transparent_32rem),radial-gradient(circle_at_top_right,rgba(20,184,166,0.14),transparent_30rem),#020617] text-slate-100">
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-6 px-4 py-5 sm:px-6 lg:px-8">
        <header className="flex flex-col gap-4 rounded-lg border border-white/10 bg-slate-950/55 p-4 shadow-2xl shadow-black/30 backdrop-blur md:flex-row md:items-center md:justify-between">
          <div className="flex items-center gap-3">
            <div className="flex size-11 items-center justify-center rounded-lg border border-cyan-300/25 bg-cyan-300/10 text-cyan-200">
              <Server className="size-5" aria-hidden />
            </div>
            <div>
              <p className="text-sm font-medium text-cyan-200">{config.appName}</p>
              <h1 className="text-2xl font-semibold tracking-normal text-white md:text-3xl">{summary.title}</h1>
              <p className="mt-1 text-sm text-slate-400">{summary.description}</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-sm text-slate-300">
            <span className="inline-flex h-9 items-center gap-2 rounded-lg border border-white/10 bg-white/[0.055] px-3">
              <Activity className="size-4 text-emerald-300" aria-hidden />
              Modo {mode}
            </span>
            <span className="inline-flex h-9 items-center rounded-lg border border-white/10 bg-white/[0.055] px-3">
              Ultima lectura {formatTime(updatedAt)}
            </span>
          </div>
        </header>

        {children}
      </div>
    </main>
  );
}
