import type { MetricsMode } from "@/types/metrics";

const metricsMode = process.env.METRICS_MODE;

export const config = {
  appName: process.env.NEXT_PUBLIC_APP_NAME ?? "IsaiahHub Dashboard",
  metricsMode: parseMetricsMode(metricsMode),
  cpuTempWarning: Number(process.env.CPU_TEMP_WARNING ?? 75),
  cpuTempCritical: Number(process.env.CPU_TEMP_CRITICAL ?? 85),
  diskUsageWarning: Number(process.env.DISK_USAGE_WARNING ?? 80),
  diskUsageCritical: Number(process.env.DISK_USAGE_CRITICAL ?? 90),
  nextcloudUrl: process.env.NEXTCLOUD_URL ?? "https://cloud.isaiahhub.com",
};

function parseMetricsMode(value: string | undefined): MetricsMode {
  if (value === "mock" || value === "auto" || value === "real") {
    return value;
  }

  return "auto";
}
