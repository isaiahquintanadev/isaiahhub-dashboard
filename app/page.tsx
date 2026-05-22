import { AlertTriangle, Cpu, Database, HardDrive, Server, ShieldCheck, Thermometer, Wifi } from "lucide-react";

import { AlertList } from "@/components/dashboard/AlertList";
import { DiskUsageCard } from "@/components/dashboard/DiskUsageCard";
import { MetricCard } from "@/components/dashboard/MetricCard";
import { MetricsChart } from "@/components/dashboard/MetricsChart";
import { SectionHeader } from "@/components/dashboard/SectionHeader";
import { ServiceStatusCard } from "@/components/dashboard/ServiceStatusCard";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { getDashboardOverview } from "@/lib/dashboard-data";
import { formatBytes, formatDuration, formatPercent } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function Home() {
  const overview = await getDashboardOverview();
  const { current, history, docker, services, alerts } = overview;

  const activeAlerts = alerts.filter((alert) => !alert.resolved);
  const healthyServices = services.filter((service) => service.status === "online").length;

  return (
    <DashboardShell
      mode={overview.mode}
      updatedAt={current.createdAt}
      summary={{
        title: current.overallStatus === "healthy" ? "Servidor estable" : "Revisar servidor",
        description: `${healthyServices}/${services.length} servicios online · ${docker.running} contenedores activos`,
      }}
    >
      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <MetricCard
          title="CPU"
          value={formatPercent(current.cpuUsage)}
          detail={`Carga ${current.load1.toFixed(2)} / ${current.load5.toFixed(2)} / ${current.load15.toFixed(2)}`}
          icon={Cpu}
          tone={current.cpuUsage > 75 ? "warning" : "cyan"}
        />
        <MetricCard
          title="Temperatura"
          value={`${Math.round(current.cpuTemp)}°C`}
          detail={current.cpuTemp >= 75 ? "Temperatura elevada" : "Dentro del rango esperado"}
          icon={Thermometer}
          tone={current.cpuTemp >= 75 ? "warning" : "emerald"}
        />
        <MetricCard
          title="RAM"
          value={formatPercent(current.ramUsage)}
          detail={`${formatBytes(current.ramUsedMb)} usados de ${formatBytes(current.ramTotalMb)}`}
          icon={Database}
          tone={current.ramUsage > 80 ? "warning" : "blue"}
        />
        <MetricCard
          title="Uptime"
          value={formatDuration(current.uptimeSeconds)}
          detail="Sistema activo"
          icon={Server}
          tone="slate"
        />
      </section>

      <section className="grid gap-4 lg:grid-cols-[1.2fr_0.8fr]">
        <div className="rounded-lg border border-white/10 bg-white/[0.045] p-4 shadow-2xl shadow-black/20 backdrop-blur">
          <SectionHeader title="Historico reciente" description="CPU, RAM y temperatura" />
          <MetricsChart data={history} />
        </div>
        <div className="grid gap-4">
          <DiskUsageCard
            title="NVMe principal"
            usedPercent={current.nvme.usedPercent}
            usedGb={current.nvme.usedGb}
            totalGb={current.nvme.totalGb}
            icon={HardDrive}
          />
          <DiskUsageCard
            title="SSD SATA /mnt/storage"
            usedPercent={current.storage.usedPercent}
            usedGb={current.storage.usedGb}
            totalGb={current.storage.totalGb}
            icon={ShieldCheck}
          />
        </div>
      </section>

      <section className="grid gap-4 xl:grid-cols-[0.9fr_1.1fr]">
        <div className="rounded-lg border border-white/10 bg-white/[0.045] p-4 backdrop-blur">
          <SectionHeader title="Servicios" description="Estado basico de la pila self-hosted" />
          <div className="grid gap-3 sm:grid-cols-2">
            {services.map((service) => (
              <ServiceStatusCard key={service.name} service={service} />
            ))}
          </div>
        </div>

        <div className="rounded-lg border border-white/10 bg-white/[0.045] p-4 backdrop-blur">
          <SectionHeader title="Docker" description="Resumen de contenedores" />
          <div className="grid gap-3 sm:grid-cols-3">
            <MetricCard title="Activos" value={docker.running.toString()} detail="Contenedores running" icon={Server} tone="emerald" compact />
            <MetricCard title="Parados" value={docker.stopped.toString()} detail="Sin acciones destructivas" icon={AlertTriangle} tone={docker.stopped > 0 ? "warning" : "slate"} compact />
            <MetricCard title="Red" value={current.networkStatus === "online" ? "Online" : "Revisar"} detail="Estado basico" icon={Wifi} tone={current.networkStatus === "online" ? "cyan" : "warning"} compact />
          </div>
          <div className="mt-4 overflow-hidden rounded-lg border border-white/10">
            <div className="grid grid-cols-[1fr_0.8fr_0.7fr] bg-white/[0.06] px-3 py-2 text-xs font-medium uppercase tracking-wide text-slate-400">
              <span>Nombre</span>
              <span>Imagen</span>
              <span>Estado</span>
            </div>
            {docker.containers.map((container) => (
              <div key={container.name} className="grid grid-cols-[1fr_0.8fr_0.7fr] gap-2 border-t border-white/10 px-3 py-3 text-sm text-slate-200">
                <span className="truncate font-medium">{container.name}</span>
                <span className="truncate text-slate-400">{container.image}</span>
                <span className={container.status === "running" ? "text-emerald-300" : "text-amber-300"}>{container.status}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="rounded-lg border border-white/10 bg-white/[0.045] p-4 backdrop-blur">
        <SectionHeader
          title="Alertas"
          description={activeAlerts.length > 0 ? `${activeAlerts.length} alertas activas` : "Sin alertas activas"}
        />
        <AlertList alerts={alerts} />
      </section>
    </DashboardShell>
  );
}
