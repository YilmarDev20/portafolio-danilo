import React, { useState, useEffect, useCallback } from "react";
import {
  BarChart3,
  Clock,
  Eye,
  Monitor,
  Smartphone,
  RefreshCw,
  Trash2,
  TrendingUp,
  Calendar,
} from "lucide-react";
import { toast } from "sonner";
import { adminService } from "../services/adminService";

interface AnalyticsManagerProps {
  adminKey: string;
}

type PeriodKey = "all" | "today" | "yesterday" | "last_week" | "last_month";

interface AnalyticsSummary {
  period: string;
  total_visits: number;
  today_visits_peru: number;
  period_counts: {
    all: number;
    today: number;
    yesterday: number;
    last_week: number;
    last_month: number;
  };
  top_section: string;
  by_section: Record<string, number>;
  by_device: Record<string, number>;
  recent_visits: Array<{
    id: number;
    section: string;
    path: string;
    device: string;
    visited_at_peru: string;
  }>;
  current_peru_time: string;
}

const SECTION_LABELS: Record<string, string> = {
  inicio: "Portada (Inicio)",
  habilidades: "Stack Técnico & Habilidades",
  experiencia: "Experiencia & Trayectoria",
  certificados: "Certificaciones & Logros",
  proyectos: "Proyectos Publicados",
  contacto: "Sección de Contacto",
  cv: "Visor / Descarga de CV",
  whatsapp: "Clic en WhatsApp",
};

const PERIOD_FILTERS: Array<{ id: PeriodKey; label: string }> = [
  { id: "all", label: "Todo el historial" },
  { id: "today", label: "Hoy" },
  { id: "yesterday", label: "Ayer" },
  { id: "last_week", label: "Semana pasada" },
  { id: "last_month", label: "Mes pasado" },
];

export const AnalyticsManager: React.FC<AnalyticsManagerProps> = ({ adminKey }) => {
  const [period, setPeriod] = useState<PeriodKey>("all");
  const [summary, setSummary] = useState<AnalyticsSummary | null>(null);
  const [loading, setLoading] = useState(true);

  const loadSummary = useCallback(async () => {
    if (!adminKey) {
      setLoading(false);
      return;
    }
    try {
      setLoading(true);
      const data = await adminService.getAnalyticsSummary(adminKey, period);
      setSummary(data);
    } catch {
      toast.error("No se pudieron cargar las analíticas de visitas.");
    } finally {
      setLoading(false);
    }
  }, [adminKey, period]);

  useEffect(() => {
    loadSummary();
  }, [loadSummary]);

  const handleClear = async () => {
    if (!adminKey) return;
    try {
      await adminService.clearAnalytics(adminKey);
      toast.success("Historial de visitas reiniciado.");
      await loadSummary();
    } catch {
      toast.error("No se pudo reiniciar el historial.");
    }
  };

  const sectionEntries = summary
    ? Object.entries(summary.by_section).sort((a, b) => b[1] - a[1])
    : [];
  const maxSectionCount = sectionEntries.length > 0 ? sectionEntries[0][1] : 1;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <BarChart3 size={20} className="text-sky-400" /> Analíticas & Visitas (Hora Perú)
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Filtra por día, ayer, semana pasada o mes pasado para ver el detalle de visitas.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={loadSummary}
            className="px-3.5 py-2 bg-slate-900 hover:bg-slate-800 text-slate-300 rounded-xl border border-slate-800 text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
          >
            <RefreshCw size={14} className={loading ? "animate-spin" : ""} />
            Actualizar
          </button>
          <button
            onClick={handleClear}
            className="px-3.5 py-2 bg-slate-900 hover:bg-red-500/10 text-slate-400 hover:text-red-400 rounded-xl border border-slate-800 hover:border-red-500/30 text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
          >
            <Trash2 size={14} />
            Limpiar
          </button>
        </div>
      </div>

      {/* Filtro por rango de fechas */}
      {adminKey && (
        <div className="flex flex-wrap items-center gap-2 bg-slate-900/40 border border-slate-800 p-3 rounded-2xl">
          <span className="text-[11px] font-bold text-slate-400 uppercase flex items-center gap-1.5 px-2">
            <Calendar size={13} className="text-sky-400" /> Rango:
          </span>
          {PERIOD_FILTERS.map((f) => {
            const count = summary?.period_counts?.[f.id];
            const isActive = period === f.id;
            return (
              <button
                key={f.id}
                onClick={() => setPeriod(f.id)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 border ${
                  isActive
                    ? "bg-sky-600/20 text-sky-300 border-sky-500/50"
                    : "bg-slate-950/70 text-slate-400 hover:text-white border-slate-800"
                }`}
              >
                <span>{f.label}</span>
                {count !== undefined && (
                  <span
                    className={`px-1.5 py-0.5 rounded-md text-[10px] font-mono ${
                      isActive ? "bg-sky-500 text-white" : "bg-slate-800 text-slate-300"
                    }`}
                  >
                    {count}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      )}

      {!adminKey ? (
        <div className="bg-slate-900/40 border border-slate-800 rounded-2xl p-8 text-center text-xs text-slate-400">
          Inicia sesión como administrador para ver las estadísticas de visitas.
        </div>
      ) : loading && !summary ? (
        <div className="text-xs text-slate-400 py-8 text-center">Cargando analíticas...</div>
      ) : summary ? (
        <>
          {/* KPIs */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-slate-900/50 border border-slate-800 rounded-2xl p-4 space-y-1">
              <p className="text-[11px] font-semibold text-slate-400 uppercase flex items-center gap-1.5">
                <Eye size={13} className="text-sky-400" /> Visitas en Rango
              </p>
              <p className="text-2xl font-black text-white font-mono">{summary.total_visits}</p>
            </div>

            <div className="bg-slate-900/50 border border-slate-800 rounded-2xl p-4 space-y-1">
              <p className="text-[11px] font-semibold text-slate-400 uppercase flex items-center gap-1.5">
                <Clock size={13} className="text-emerald-400" /> Hoy (Hora Perú)
              </p>
              <p className="text-2xl font-black text-emerald-400 font-mono">
                {summary.today_visits_peru}
              </p>
            </div>

            <div className="bg-slate-900/50 border border-slate-800 rounded-2xl p-4 space-y-1">
              <p className="text-[11px] font-semibold text-slate-400 uppercase flex items-center gap-1.5">
                <TrendingUp size={13} className="text-indigo-400" /> Módulo Top
              </p>
              <p className="text-sm font-bold text-white truncate pt-1">
                {SECTION_LABELS[summary.top_section] || summary.top_section}
              </p>
            </div>

            <div className="bg-slate-900/50 border border-slate-800 rounded-2xl p-4 space-y-1">
              <p className="text-[11px] font-semibold text-slate-400 uppercase flex items-center gap-1.5">
                <Smartphone size={13} className="text-purple-400" /> PC / Móvil
              </p>
              <p className="text-sm font-bold text-white font-mono pt-1 flex items-center gap-3">
                <span className="inline-flex items-center gap-1">
                  <Monitor size={14} className="text-sky-400" /> {summary.by_device.Desktop || 0}
                </span>
                <span className="inline-flex items-center gap-1">
                  <Smartphone size={14} className="text-emerald-400" /> {summary.by_device.Mobile || 0}
                </span>
              </p>
            </div>
          </div>

          {/* Desglose por Módulo */}
          <div className="bg-slate-900/50 border border-slate-800 rounded-2xl p-5 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <h3 className="text-sm font-bold text-white">Actividad por Módulo del Portafolio</h3>
              <span className="text-[11px] font-mono text-sky-400">
                Hora actual Perú (UTC-5): {summary.current_peru_time}
              </span>
            </div>

            {sectionEntries.length === 0 ? (
              <p className="text-xs text-slate-500">No hay visitas registradas en este rango.</p>
            ) : (
              <div className="space-y-3">
                {sectionEntries.map(([sec, count]) => {
                  const pct = Math.max(8, Math.round((count / maxSectionCount) * 100));
                  return (
                    <div key={sec} className="space-y-1">
                      <div className="flex justify-between text-xs">
                        <span className="text-slate-300 font-medium">
                          {SECTION_LABELS[sec] || sec}
                        </span>
                        <span className="font-mono text-sky-400 font-bold">{count}</span>
                      </div>
                      <div className="h-2 bg-slate-950 rounded-full overflow-hidden border border-slate-800/80">
                        <div
                          className="h-full bg-linear-to-r from-sky-600 to-cyan-400 rounded-full transition-all"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Tabla de Últimas Visitas */}
          <div className="bg-slate-900/50 border border-slate-800 rounded-2xl overflow-hidden">
            <div className="px-5 py-3.5 border-b border-slate-800 flex items-center justify-between">
              <h3 className="text-sm font-bold text-white">
                Detalle de Visitas ({summary.recent_visits.length})
              </h3>
              <span className="text-[11px] text-slate-400">Zona horaria: America/Lima</span>
            </div>

            {summary.recent_visits.length === 0 ? (
              <div className="p-6 text-center text-xs text-slate-500">
                No hay registros de visitas en el rango seleccionado.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-950/70 text-slate-400 uppercase text-[10px]">
                    <tr>
                      <th className="px-5 py-3">Fecha y Hora (Perú)</th>
                      <th className="px-5 py-3">Módulo Visitado</th>
                      <th className="px-5 py-3">Dispositivo</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/70">
                    {summary.recent_visits.map((v) => (
                      <tr key={v.id} className="hover:bg-slate-900/70">
                        <td className="px-5 py-3 font-mono text-sky-300 whitespace-nowrap">
                          {v.visited_at_peru}
                        </td>
                        <td className="px-5 py-3 text-slate-200 font-medium">
                          {SECTION_LABELS[v.section] || v.section}
                        </td>
                        <td className="px-5 py-3 text-slate-400">{v.device}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      ) : null}
    </div>
  );
};
