import { config } from "@/lib/config";
import { getMockDashboardOverview } from "@/lib/mock-data";
import type { DashboardOverview, HistoryPoint } from "@/types/metrics";

export async function getDashboardOverview(): Promise<DashboardOverview> {
  if (config.metricsMode === "mock") {
    return getMockDashboardOverview();
  }

  try {
    const { readSystemMetric } = await import("@/lib/system");
    const current = await readSystemMetric();
    const mock = getMockDashboardOverview();

    return {
      ...mock,
      mode: config.metricsMode,
      current,
      history: buildHistoryFromCurrent(current.createdAt, current.cpuUsage, current.ramUsage, current.cpuTemp),
      alerts: mock.alerts.map((alert) => ({
        ...alert,
        severity: config.metricsMode === "real" ? "info" : alert.severity,
        message: config.metricsMode === "real" ? "Metricas reales leidas desde el sistema host." : alert.message,
      })),
    };
  } catch (error) {
    if (config.metricsMode === "real") {
      throw error;
    }

    return getMockDashboardOverview();
  }
}

function buildHistoryFromCurrent(createdAt: string, cpuUsage: number, ramUsage: number, cpuTemp: number): HistoryPoint[] {
  const base = new Date(createdAt);

  return Array.from({ length: 18 }, (_, index) => {
    const minutesAgo = (17 - index) * 5;
    const date = new Date(base.getTime() - minutesAgo * 60_000);

    return {
      time: date.toISOString(),
      cpuUsage: Math.max(cpuUsage - 5 + index * 0.4, 0),
      ramUsage: Math.max(ramUsage - 3 + index * 0.2, 0),
      cpuTemp: Math.max(cpuTemp - 4 + index * 0.25, 0),
    };
  });
}
