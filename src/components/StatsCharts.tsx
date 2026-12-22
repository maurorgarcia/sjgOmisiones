"use client";

import { useMemo, useEffect, useState } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";
import { format, subDays, parseISO, differenceInCalendarDays, eachDayOfInterval, eachMonthOfInterval } from "date-fns";
import { es } from "date-fns/locale";
import { useTheme } from "next-themes";
import { ErrorCarga } from "@/types";

interface StatsChartsProps {
  data: ErrorCarga[];
  /** Registros del gráfico de evolución */
  serie: ErrorCarga[];
  /** Si hay una sola fecha elegida */
  diaElegido: string | null;
}

const DARK_COLORS = [
  "#f59e0b", // amber-500
  "#fbbf24", // amber-400
  "#d97706", // amber-600
  "#60a5fa", // blue-400
  "#34d399", // emerald-400
  "#a78bfa", // violet-400
];

const LIGHT_COLORS = [
  "#d97706", // amber-600
  "#b45309", // amber-700
  "#ea580c", // orange-600
  "#2563eb", // blue-600
  "#059669", // emerald-600
  "#7c3aed", // violet-600
];

export function StatsCharts({ data, serie, diaElegido }: StatsChartsProps) {
  const { theme, resolvedTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  
  useEffect(() => {
    setMounted(true);
  }, []);

  const isDark = mounted && (theme === "dark" || resolvedTheme === "dark");
  const currentColors = isDark ? DARK_COLORS : LIGHT_COLORS;

  // 1. Evolución: por día o por mes según el período que se está mirando
  const { puntos, titulo } = useMemo(() => {
    const fechas = serie.map((e) => e.fecha.slice(0, 10)).sort();
    const hasta = parseISO(diaElegido ?? fechas.at(-1) ?? format(new Date(), "yyyy-MM-dd"));
    const desde = diaElegido ? subDays(hasta, 13) : parseISO(fechas[0] ?? format(hasta, "yyyy-MM-dd"));
    const porMes = differenceInCalendarDays(hasta, desde) > 31;
    const clave = porMes ? "yyyy-MM" : "yyyy-MM-dd";

    const cuenta: Record<string, number> = {};
    fechas.forEach((f) => {
      const k = porMes ? f.slice(0, 7) : f;
      cuenta[k] = (cuenta[k] || 0) + 1;
    });

    const periodos = porMes
      ? eachMonthOfInterval({ start: desde, end: hasta })
      : eachDayOfInterval({ start: desde, end: hasta });

    return {
      puntos: periodos.map((d) => ({
        name: format(d, porMes ? "MMM yy" : "dd/MM", { locale: es }),
        total: cuenta[format(d, clave)] || 0,
      })),
      titulo: diaElegido
        ? `Errores: 14 días hasta el ${format(hasta, "dd/MM")}`
        : porMes ? "Errores por mes" : "Errores por día",
    };
  }, [serie, diaElegido]);

  // 2. Data for Motives Chart
  const motivesData = useMemo(() => {
    const counts: Record<string, number> = {};
    data.forEach((err) => {
      counts[err.motivo_error] = (counts[err.motivo_error] || 0) + 1;
    });
    return Object.entries(counts)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value);
  }, [data]);

  // 3. Data for Top OTs
  const otData = useMemo(() => {
    const counts: Record<string, number> = {};
    data.forEach((err) => {
      if (err.ot) {
        counts[err.ot] = (counts[err.ot] || 0) + 1;
      }
    });
    return Object.entries(counts)
      .map(([name, value]) => ({ name: `OT ${name}`, value }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 5);
  }, [data]);

  if (data.length === 0) return null;

  const tooltipStyle = {
    backgroundColor: isDark ? "#0a0c10" : "#ffffff",
    borderRadius: "16px",
    boxShadow: isDark ? "0 20px 25px -5px rgb(0 0 0 / 0.8)" : "0 10px 15px -3px rgb(0 0 0 / 0.1)",
    fontSize: "11px",
    fontWeight: "500",
    color: isDark ? "#f8fafc" : "#0f172a",
    border: `1px solid ${isDark ? "rgba(251,191,36,0.3)" : "rgba(180,83,9,0.3)"}`,
  };

  const axisStyle = {
    fill: isDark ? "#94a3b8" : "#475569",
    fontSize: 10,
    fontWeight: "500",
  };

  const gridStroke = isDark ? "rgba(255,255,255,0.02)" : "rgba(0,0,0,0.05)";

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-3">
      {/* Daily Chart */}
      <div className="bg-card p-5 rounded-xl border border-border shadow-sm flex flex-col hover:border-accent-gold/20 transition-all duration-300 group">
        <h3 className="text-[11px] font-semibold text-muted mb-4  group-hover:text-accent-gold/50 transition-colors">{titulo}</h3>
        <div className="h-[200px] w-full mt-auto">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={puntos}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={gridStroke} />
              <XAxis dataKey="name" axisLine={false} tickLine={false} tick={axisStyle} dy={5} />
              <YAxis axisLine={false} tickLine={false} tick={axisStyle} />
              <Tooltip 
                cursor={{ fill: isDark ? 'rgba(251,191,36,0.05)' : 'rgba(217,119,6,0.05)', radius: 8 }}
                contentStyle={tooltipStyle}
                itemStyle={{ color: isDark ? '#fbbf24' : '#d97706' }}
              />
              <Bar dataKey="total" fill="url(#colorTotal)" radius={[6, 6, 0, 0]} barSize={16}>
                <defs>
                  <linearGradient id="colorTotal" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={isDark ? "#fbbf24" : "#d97706"} stopOpacity={0.8}/>
                    <stop offset="95%" stopColor={isDark ? "#d97706" : "#b45309"} stopOpacity={0.8}/>
                  </linearGradient>
                </defs>
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Top OTs Chart */}
      <div className="bg-card p-5 rounded-xl border border-border shadow-sm flex flex-col hover:border-accent-gold/20 transition-all duration-300 group">
        <h3 className="text-[11px] font-semibold text-muted mb-4  group-hover:text-accent-gold/50 transition-colors">Top 5 OTs con más errores</h3>
        <div className="h-[200px] w-full mt-auto">
          {otData.length > 0 ? (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={otData} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke={gridStroke} />
                <XAxis type="number" hide />
                <YAxis dataKey="name" type="category" axisLine={false} tickLine={false} tick={axisStyle} width={80} />
                <Tooltip 
                  cursor={{ fill: isDark ? 'rgba(251,191,36,0.05)' : 'rgba(217,119,6,0.05)', radius: 8 }}
                  contentStyle={tooltipStyle}
                  itemStyle={{ color: isDark ? '#fbbf24' : '#d97706' }}
                />
                <Bar dataKey="value" fill={isDark ? "#fbbf24" : "#d97706"} radius={[0, 6, 6, 0]} barSize={14} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex items-center justify-center h-full text-muted text-[11px] font-semibold  bg-card rounded-xl border border-dashed border-border">
              No hay datos de OTs
            </div>
          )}
        </div>
      </div>

      {/* Motives Chart */}
      <div className="bg-card p-5 rounded-xl border border-border shadow-sm flex flex-col hover:border-accent-gold/20 transition-all duration-300 group">
        <h3 className="text-[11px] font-semibold text-muted mb-4  group-hover:text-accent-gold/50 transition-colors">Distribución por Motivo</h3>
        <div className="h-[200px] w-full mt-auto">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie data={motivesData} cx="50%" cy="50%" innerRadius={60} outerRadius={80} paddingAngle={8} dataKey="value" animationBegin={0} animationDuration={1000} stroke="none">
                {motivesData.map((_, index) => (
                  <Cell key={`cell-${index}`} fill={currentColors[index % currentColors.length]} />
                ))}
              </Pie>
              <Tooltip 
                contentStyle={tooltipStyle}
              />
              <Legend verticalAlign="bottom" height={36} iconType="circle" wrapperStyle={{ fontSize: '9px', paddingTop: '10px', fontWeight: '700', color: isDark ? '#475569' : '#64748b' }} />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
