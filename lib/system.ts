import { readFile } from "node:fs/promises";
import { execFile } from "node:child_process";
import { promisify } from "node:util";

import type { SystemMetric } from "@/types/metrics";

const execFileAsync = promisify(execFile);

export async function readSystemMetric(): Promise<SystemMetric> {
  const [meminfo, loadavg, uptime, rootDisk, storageDisk, cpuTemp] = await Promise.all([
    readMeminfo(),
    readLoadavg(),
    readUptime(),
    readDisk("/"),
    readDisk("/mnt/storage").catch(() => readDisk("/")),
    readCpuTemp().catch(() => 0),
  ]);

  const ramUsage = meminfo.totalMb > 0 ? (meminfo.usedMb / meminfo.totalMb) * 100 : 0;
  const cpuUsage = await readCpuUsage();

  return {
    createdAt: new Date().toISOString(),
    overallStatus: cpuTemp >= 85 || rootDisk.usedPercent >= 90 || storageDisk.usedPercent >= 90 ? "critical" : "healthy",
    cpuUsage,
    ramUsage,
    ramTotalMb: meminfo.totalMb,
    ramUsedMb: meminfo.usedMb,
    cpuTemp,
    load1: loadavg.load1,
    load5: loadavg.load5,
    load15: loadavg.load15,
    uptimeSeconds: uptime,
    networkStatus: "online",
    nvme: rootDisk,
    storage: storageDisk,
  };
}

async function readMeminfo() {
  const content = await readFile("/proc/meminfo", "utf8");
  const values = new Map<string, number>();

  for (const line of content.split("\n")) {
    const match = line.match(/^(\w+):\s+(\d+)/);
    if (match) {
      values.set(match[1], Number(match[2]));
    }
  }

  const totalKb = values.get("MemTotal") ?? 0;
  const availableKb = values.get("MemAvailable") ?? 0;
  const usedKb = Math.max(totalKb - availableKb, 0);

  return {
    totalMb: Math.round(totalKb / 1024),
    usedMb: Math.round(usedKb / 1024),
  };
}

async function readLoadavg() {
  const content = await readFile("/proc/loadavg", "utf8");
  const [load1, load5, load15] = content.trim().split(/\s+/).map(Number);

  return { load1, load5, load15 };
}

async function readUptime() {
  const content = await readFile("/proc/uptime", "utf8");
  return Math.round(Number(content.split(" ")[0] ?? 0));
}

async function readCpuTemp() {
  const candidates = [
    "/sys/class/thermal/thermal_zone0/temp",
    "/host/sys/class/thermal/thermal_zone0/temp",
  ];

  for (const path of candidates) {
    try {
      const raw = await readFile(path, "utf8");
      const value = Number(raw.trim());
      return value > 1000 ? value / 1000 : value;
    } catch {
      // Continue with the next known path.
    }
  }

  const { stdout } = await execFileAsync("sensors");
  const match = stdout.match(/\+([0-9.]+)°C/);
  return match ? Number(match[1]) : 0;
}

async function readDisk(path: string) {
  const { stdout } = await execFileAsync("df", ["-k", path]);
  const [, line] = stdout.trim().split("\n");
  const columns = line.trim().split(/\s+/);
  const totalKb = Number(columns[1] ?? 0);
  const usedKb = Number(columns[2] ?? 0);
  const usedPercent = Number((columns[4] ?? "0").replace("%", ""));

  return {
    usedPercent,
    totalGb: Math.round((totalKb / 1024 / 1024) * 10) / 10,
    usedGb: Math.round((usedKb / 1024 / 1024) * 10) / 10,
  };
}

async function readCpuUsage() {
  const first = await readProcStat();
  await new Promise((resolve) => setTimeout(resolve, 120));
  const second = await readProcStat();
  const idle = second.idle - first.idle;
  const total = second.total - first.total;

  if (total <= 0) {
    return 0;
  }

  return Math.round((100 - (idle / total) * 100) * 10) / 10;
}

async function readProcStat() {
  const content = await readFile("/proc/stat", "utf8");
  const cpuLine = content.split("\n")[0] ?? "";
  const values = cpuLine.trim().split(/\s+/).slice(1).map(Number);
  const idle = (values[3] ?? 0) + (values[4] ?? 0);
  const total = values.reduce((sum, value) => sum + value, 0);

  return { idle, total };
}
