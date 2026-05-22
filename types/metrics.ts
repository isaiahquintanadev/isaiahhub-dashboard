export type MetricsMode = "mock" | "auto" | "real";

export type OverallStatus = "healthy" | "warning" | "critical";

export type ServiceStatus = "online" | "degraded" | "offline";

export type AlertSeverity = "info" | "warning" | "critical";

export type SystemMetric = {
  createdAt: string;
  overallStatus: OverallStatus;
  cpuUsage: number;
  ramUsage: number;
  ramTotalMb: number;
  ramUsedMb: number;
  cpuTemp: number;
  load1: number;
  load5: number;
  load15: number;
  uptimeSeconds: number;
  networkStatus: "online" | "offline";
  nvme: DiskMetric;
  storage: DiskMetric;
};

export type DiskMetric = {
  usedPercent: number;
  totalGb: number;
  usedGb: number;
};

export type HistoryPoint = {
  time: string;
  cpuUsage: number;
  ramUsage: number;
  cpuTemp: number;
};

export type ServiceCheck = {
  name: string;
  status: ServiceStatus;
  detail: string;
  checkedAt: string;
};

export type DockerContainer = {
  name: string;
  image: string;
  status: "running" | "stopped" | "unknown";
  uptime: string;
  restarts: number;
};

export type DockerSummary = {
  running: number;
  stopped: number;
  containers: DockerContainer[];
};

export type DashboardAlert = {
  id: string;
  createdAt: string;
  severity: AlertSeverity;
  title: string;
  message: string;
  resolved: boolean;
};

export type DashboardOverview = {
  mode: MetricsMode;
  current: SystemMetric;
  history: HistoryPoint[];
  services: ServiceCheck[];
  docker: DockerSummary;
  alerts: DashboardAlert[];
};
