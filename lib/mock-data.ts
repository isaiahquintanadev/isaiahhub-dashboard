import type { DashboardAlert, DashboardOverview, DockerSummary, HistoryPoint, ServiceCheck, SystemMetric } from "@/types/metrics";

const now = new Date();

export function getMockDashboardOverview(): DashboardOverview {
  const current = getMockCurrentMetric();

  return {
    mode: "mock",
    current,
    history: getMockHistory(),
    services: getMockServices(current.createdAt),
    docker: getMockDocker(),
    alerts: getMockAlerts(),
  };
}

export function getMockCurrentMetric(): SystemMetric {
  return {
    createdAt: now.toISOString(),
    overallStatus: "healthy",
    cpuUsage: 28,
    ramUsage: 46,
    ramTotalMb: 16384,
    ramUsedMb: 7536,
    cpuTemp: 54,
    load1: 0.42,
    load5: 0.38,
    load15: 0.35,
    uptimeSeconds: 432000,
    networkStatus: "online",
    nvme: {
      usedPercent: 58,
      totalGb: 512,
      usedGb: 297,
    },
    storage: {
      usedPercent: 41,
      totalGb: 931,
      usedGb: 382,
    },
  };
}

function getMockHistory(): HistoryPoint[] {
  return Array.from({ length: 18 }, (_, index) => {
    const minutesAgo = (17 - index) * 5;
    const date = new Date(now.getTime() - minutesAgo * 60_000);

    return {
      time: date.toISOString(),
      cpuUsage: 24 + Math.sin(index / 2) * 8 + (index % 5),
      ramUsage: 43 + Math.cos(index / 3) * 4,
      cpuTemp: 51 + Math.sin(index / 2.4) * 5,
    };
  });
}

function getMockServices(checkedAt: string): ServiceCheck[] {
  return [
    { name: "Nextcloud", status: "online", detail: "cloud.isaiahhub.com responde", checkedAt },
    { name: "Cloudflare Tunnel", status: "online", detail: "Servicio activo", checkedAt },
    { name: "Docker", status: "online", detail: "Daemon disponible", checkedAt },
    { name: "Portainer", status: "online", detail: "Panel accesible", checkedAt },
  ];
}

function getMockDocker(): DockerSummary {
  return {
    running: 4,
    stopped: 1,
    containers: [
      { name: "nextcloud", image: "nextcloud:latest", status: "running", uptime: "5d 2h", restarts: 0 },
      { name: "mariadb", image: "mariadb:11", status: "running", uptime: "5d 2h", restarts: 0 },
      { name: "cloudflared", image: "cloudflare/cloudflared", status: "running", uptime: "5d 2h", restarts: 1 },
      { name: "portainer", image: "portainer/portainer-ce", status: "running", uptime: "5d 1h", restarts: 0 },
      { name: "old-backup-job", image: "alpine", status: "stopped", uptime: "-", restarts: 0 },
    ],
  };
}

function getMockAlerts(): DashboardAlert[] {
  return [
    {
      id: "mock-1",
      createdAt: new Date(now.getTime() - 22 * 60_000).toISOString(),
      severity: "info",
      title: "Modo desarrollo",
      message: "Mostrando datos simulados hasta ejecutar el dashboard en Debian con METRICS_MODE=real.",
      resolved: false,
    },
  ];
}
