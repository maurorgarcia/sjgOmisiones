"use client";
import { Ordenable, QuitarOrden } from "@/components/Ordenable";
import dynamic from "next/dynamic";

import { useMemo, memo, useState, useCallback, useEffect } from "react";
import {
  ExternalLink, CheckCircle2, Clock, AlertTriangle, TrendingDown,
  CheckCheck, Loader2, Search,
} from "lucide-react";
import { format } from "date-fns";
import { es } from "date-fns/locale";
// Los gráficos son pesados: se bajan aparte para que la pantalla aparezca antes
const StatsCharts = memo(dynamic(() => import("@/components/StatsCharts").then((m) => m.StatsCharts), { ssr: false }));
import { Skeleton } from "@/components/Skeleton";
import { useErrores } from "../useErrores";
import { Totales } from "@/components/errores/Totales";
import { Filtros } from "@/components/errores/Filtros";
import { EtiquetaEstado, EtiquetaMotivo } from "@/components/errores/Etiquetas";
import { CargarMas } from "@/components/CargarMas";
import { descargarExcel } from "@/lib/descargar";
import { useNombresMarcados } from "@/lib/useNombresMarcados";

export default function ReportePage() {
  const {
    errores, resumen, serie, diaElegido, loading, loadingMore, hasMore, filtro, filtroMotivo, filtroSector,
    fechaFiltro, fechaHasta, orden, quitarOrden, setFiltro, setFiltroMotivo, setFiltroSector,
    setFechaFiltro, setFechaHasta, search, setSearch, handleSort, loadMore,
  } = useErrores({ defaultFiltro: "todos", persistFilters: true });

  const [searchTyped, setSearchTyped] = useState("");
  const { checkedNames, toggleNameHighlight } = useNombresMarcados();

  const filteredErrores = errores;

  useEffect(() => {
    const timer = setTimeout(() => { setSearch(searchTyped); }, 400);
    return () => clearTimeout(timer);
  }, [searchTyped, setSearch]);

  const dateLabel = useMemo(() => {
    if (!fechaFiltro) return "Todos los registros";
    return fechaHasta
      ? `${format(new Date(fechaFiltro + "T12:00:00"), "d/M/yyyy", { locale: es })} – ${format(new Date(fechaHasta + "T12:00:00"), "d/M/yyyy", { locale: es })}`
      : format(new Date(fechaFiltro + "T12:00:00"), "EEEE d 'de' MMMM", { locale: es });
  }, [fechaFiltro, fechaHasta]);

  const exportar = useCallback((extra: Record<string, string>, opciones: Parameters<typeof descargarExcel>[1]) => {
    const params = new URLSearchParams({
      filter: filtro,
      ...extra,
      ...(fechaFiltro && { fecha: fechaFiltro }),
      ...(fechaHasta && { fechaHasta }),
      ...(filtroSector.trim() && { sector: filtroSector.trim() }),
      ...(search.trim() && { q: search.trim() }),
    });
    descargarExcel(`/api/exportar?${params}`, opciones);
  }, [filtro, fechaFiltro, fechaHasta, filtroSector, search]);

  const handleDownload = () => exportar(
    { motivo: filtroMotivo },
    { nombre: `omisiones_${filtro}.xlsx`, nombreDelServidor: true, exito: "Excel generado correctamente." },
  );

  const handleDownloadIncompletos = () => exportar(
    { subgroup: "omisiones_fichadas" },
    {
      nombre: `Reporte_Omisiones_y_Fichadas_${fechaFiltro || "Historico"}.xlsx`,
      sinDatos: "No hay registros de Omisiones/Fichadas en este periodo.",
      exito: "Excel de Omisiones/Fichadas generado.",
    },
  );

  // Todos los motivos excepto "Saldo hrs insuficiente" y "Otro"
  // (salvo que "Otro" comparta legajo+día con un motivo de omisión/OT/fichada)
  const handleDownloadReporte = () => exportar(
    { subgroup: "sin_otros_saldo" },
    {
      nombre: "Omisiones_Reporte.xlsx",
      nombreDelServidor: true,
      sinDatos: "No hay datos para exportar con estos filtros.",
      exito: "Reporte generado (sin Saldo / Otro no relacionado).",
    },
  );

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-xl font-semibold text-foreground tracking-tight">Reporte de Errores</h1>
          <p className="text-sm text-muted mt-0.5">{dateLabel}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={handleDownloadIncompletos}
            disabled={loading}
            className="flex items-center gap-2 px-3 py-2 rounded-lg bg-orange-500/10 border border-orange-500/20 text-xs font-medium text-orange-600 dark:text-orange-400 hover:bg-orange-500/20 transition-colors disabled:opacity-50"
            title="Solo Omisión, Par de fichada incompleto y OT Inexistente"
          >
            <AlertTriangle className="w-3.5 h-3.5" />
            Omisiones / Fichadas
          </button>
          <button
            onClick={handleDownloadReporte}
            disabled={loading}
            className="flex items-center gap-2 px-3 py-2 rounded-lg bg-accent-gold hover:bg-accent-gold-dark text-white font-semibold text-sm transition-colors disabled:opacity-50 shadow-sm"
            title="Excluye 'Saldo hrs insuficiente' y 'Otro' (salvo que el Otro esté vinculado a una omisión/OT)"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            <span className="text-xs">Reporte</span>
          </button>
          <button
            onClick={handleDownload}
            disabled={loading}
            className="flex items-center gap-2 px-3 py-2 rounded-lg border border-border text-sm text-muted hover:text-foreground hover:bg-black/[0.04] dark:hover:bg-white/[0.04] transition-colors disabled:opacity-50"
            title="Exporta todo lo que cumple los filtros"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            <span className="text-xs">Todo</span>
          </button>
        </div>
      </div>

      <Totales registros={resumen} />

      {/* Charts */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <Skeleton className="h-[280px]" />
          <Skeleton className="h-[280px]" />
          <Skeleton className="h-[280px]" />
        </div>
      ) : (
        errores.length > 0 && <StatsCharts data={resumen} serie={serie} diaElegido={diaElegido} />
      )}

      <Filtros
        filtro={filtro} filtroMotivo={filtroMotivo} filtroSector={filtroSector} fechaFiltro={fechaFiltro} fechaHasta={fechaHasta}
        setFiltro={setFiltro} setFiltroMotivo={setFiltroMotivo} setFiltroSector={setFiltroSector} setFechaFiltro={setFechaFiltro} setFechaHasta={setFechaHasta}
      />

      {/* Search */}
        <div className="flex items-center gap-2">
          <div className="relative max-w-xs w-full">
            <Search className="w-3.5 h-3.5 text-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchTyped}
              onChange={(e) => setSearchTyped(e.target.value)}
              placeholder="Buscar por nombre, legajo o OT..."
              className="w-full pl-9 pr-3 border border-border rounded-lg py-2 text-xs font-medium text-foreground placeholder:text-muted focus:ring-2 focus:ring-accent-gold/30 focus:border-accent-gold outline-none transition bg-background"
            />
          </div>
          {searchTyped.trim() && (
            <span className="text-xs text-muted">
              {loading ? "Buscando..." : `${errores.length} resultado(s)`}
            </span>
          )}
        </div>

      {/* Table */}
      <QuitarOrden orden={orden} onClick={quitarOrden} />

      <div className="bg-card border border-border rounded-xl overflow-hidden">
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="text-[11px] font-medium text-muted uppercase tracking-wide bg-background border-b border-border">
              <tr>
                <Ordenable campo="resuelto" etiqueta="Estado" orden={orden} onClick={handleSort} />
                <Ordenable campo="fecha" etiqueta="Fecha" orden={orden} onClick={handleSort} />
                <Ordenable campo="nombre_apellido" etiqueta="Empleado" orden={orden} onClick={handleSort} />
                <Ordenable campo="motivo_error" etiqueta="Motivo" orden={orden} onClick={handleSort} />
                <th className="px-5 py-3.5">OT / Sector</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {loading ? (
                <tr>
                  <td colSpan={5} className="py-20 text-center">
                    <Loader2 className="w-6 h-6 animate-spin text-accent-gold mx-auto" />
                  </td>
                </tr>
              ) : filteredErrores.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-16 text-center">
                    <CheckCheck className="w-6 h-6 text-muted mx-auto mb-2" />
                    <p className="text-sm text-muted">
                      {errores.length === 0 ? "No hay errores para mostrar" : "Ningún registro coincide"}
                    </p>
                  </td>
                </tr>
              ) : filteredErrores.map((err) => (
                <tr key={err.id} className={`hover:bg-black/[0.03] dark:hover:bg-white/[0.03] transition-colors ${err.resuelto ? "opacity-60" : ""}`}>
                  <td className="px-5 py-3.5">
                    <EtiquetaEstado resuelto={err.resuelto} />
                  </td>
                  <td className="px-5 py-3.5 whitespace-nowrap">
                    <div className="font-medium text-foreground">{format(new Date(err.fecha.split("T")[0] + "T12:00:00"), "dd MMM yyyy", { locale: es })}</div>
                    <div className="text-xs text-muted mt-0.5">{err.dia_semana}</div>
                  </td>
                  <td className="px-5 py-3.5">
                    <div onClick={() => toggleNameHighlight(err.nombre_apellido)}
                      className={`font-medium cursor-pointer transition-all ${checkedNames.has(err.nombre_apellido) ? "text-emerald-600 dark:text-emerald-400" : "text-foreground hover:text-accent-gold"}`}
                      title="Click para marcar progreso">
                      {err.nombre_apellido}
                    </div>
                    <div className="text-xs text-muted mt-0.5">Leg: {err.legajo}</div>
                  </td>
                  <td className="px-5 py-3.5">
                    <EtiquetaMotivo motivo={err.motivo_error} />
                    {err.notas && (
                      <div className="text-xs text-muted mt-1.5 max-w-[200px] truncate italic" title={err.notas}>
                        &quot;{err.notas}&quot;
                      </div>
                    )}
                  </td>
                  <td className="px-5 py-3.5">
                    <div className="font-medium text-foreground text-xs">{err.sector}</div>
                    <div className="text-xs text-muted mt-0.5">
                      {err.ot ? `OT: ${err.ot}` : "Sin OT"}
                      {err.horario ? ` · ${err.horario}` : ""}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Mobile */}
        <div className="md:hidden divide-y divide-border">
          {loading ? (
            <div className="p-10 text-center"><Loader2 className="w-5 h-5 animate-spin text-accent-gold mx-auto" /></div>
          ) : filteredErrores.length === 0 ? (
            <div className="p-12 text-center text-sm text-muted">No hay registros</div>
          ) : filteredErrores.map((err) => (
            <div key={err.id} className={`p-4 space-y-3 ${err.resuelto ? "opacity-60" : ""}`}>
              <div className="flex justify-between items-start">
                <div>
                  <p className="text-xs text-muted">{format(new Date(err.fecha.split("T")[0] + "T12:00:00"), "dd MMM yyyy", { locale: es })}</p>
                  <h4 className={`font-medium text-sm mt-0.5 cursor-pointer ${checkedNames.has(err.nombre_apellido) ? "text-emerald-600 dark:text-emerald-400" : "text-foreground"}`}
                    onClick={() => toggleNameHighlight(err.nombre_apellido)}>
                    {err.nombre_apellido}
                  </h4>
                  <p className="text-xs text-muted mt-0.5">Leg: {err.legajo}</p>
                </div>
                {err.resuelto ? <CheckCircle2 className="w-4 h-4 text-emerald-500" /> : <Clock className="w-4 h-4 text-accent-gold" />}
              </div>
              <div className="flex flex-wrap gap-2">
                <EtiquetaMotivo motivo={err.motivo_error} />
                {err.ot && <span className="text-[11px] font-medium bg-background border border-border px-2 py-1 rounded-md text-muted">OT: {err.ot}</span>}
              </div>
              <div className="flex justify-between items-center bg-background rounded-lg p-3 border border-border">
                <div>
                  <p className="text-[11px] text-muted mb-0.5">Sector</p>
                  <p className="text-xs font-medium text-foreground">{err.sector}</p>
                </div>
                {err.horario && (
                  <div className="text-right">
                    <p className="text-[11px] text-muted mb-0.5">Horario</p>
                    <p className="text-xs font-medium text-foreground">{err.horario}</p>
                  </div>
                )}
              </div>
              {err.notas && (
                <p className="text-xs text-muted italic border-l-2 border-accent-gold/20 pl-3">&quot;{err.notas}&quot;</p>
              )}
            </div>
          ))}
        </div>

        {!loading && hasMore && errores.length > 0 && <CargarMas cargando={loadingMore} onClick={loadMore} />}
      </div>
    </div>
  );
}
