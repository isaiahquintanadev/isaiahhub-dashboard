"use client";

import { useSyncExternalStore } from "react";
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

import { formatTime } from "@/lib/format";
import type { HistoryPoint } from "@/types/metrics";

type MetricsChartProps = {
  data: HistoryPoint[];
};

export function MetricsChart({ data }: MetricsChartProps) {
  const mounted = useSyncExternalStore(subscribe, () => true, () => false);

  if (!mounted) {
    return <div className="h-[320px] w-full rounded-lg bg-slate-950/30" />;
  }

  return (
    <div className="h-[320px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
          <defs>
            <linearGradient id="cpuGradient" x1="0" x2="0" y1="0" y2="1">
              <stop offset="0%" stopColor="#22d3ee" stopOpacity={0.35} />
              <stop offset="100%" stopColor="#22d3ee" stopOpacity={0} />
            </linearGradient>
            <linearGradient id="ramGradient" x1="0" x2="0" y1="0" y2="1">
              <stop offset="0%" stopColor="#60a5fa" stopOpacity={0.28} />
              <stop offset="100%" stopColor="#60a5fa" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid stroke="rgba(148, 163, 184, 0.16)" vertical={false} />
          <XAxis
            dataKey="time"
            tickFormatter={formatTime}
            tick={{ fill: "#94a3b8", fontSize: 12 }}
            tickLine={false}
            axisLine={false}
          />
          <YAxis tick={{ fill: "#94a3b8", fontSize: 12 }} tickLine={false} axisLine={false} />
          <Tooltip
            contentStyle={{
              background: "rgba(15, 23, 42, 0.96)",
              border: "1px solid rgba(255,255,255,0.12)",
              borderRadius: 8,
              color: "#e2e8f0",
            }}
            labelFormatter={(value) => formatTime(String(value))}
          />
          <Area type="monotone" dataKey="cpuUsage" name="CPU %" stroke="#22d3ee" fill="url(#cpuGradient)" strokeWidth={2} />
          <Area type="monotone" dataKey="ramUsage" name="RAM %" stroke="#60a5fa" fill="url(#ramGradient)" strokeWidth={2} />
          <Area type="monotone" dataKey="cpuTemp" name="Temp °C" stroke="#f59e0b" fill="transparent" strokeWidth={2} />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

function subscribe() {
  return () => undefined;
}
