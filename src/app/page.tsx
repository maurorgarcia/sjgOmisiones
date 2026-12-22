"use client";
import dynamic from "next/dynamic";

import { useState, useMemo, useCallback, useEffect, memo } from "react";
import { supabase } from "@/lib/supabase";
import { ExternalLink, CheckCircle2, Clock, Send, CheckCheck, Loader2, Trash2, Pencil, Search } from "lucide-react";
import Link from "next/link";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import { useSession } from "next-auth/react";
import { toast } from "sonner";
import { ErrorCarga } from "@/types";
import { EditarRegistro } from "@/components/errores/EditarRegistro";
// Los gráficos son pesados: se bajan aparte para que la pantalla aparezca antes
const StatsCharts = memo(dynamic(() => import("@/components/StatsCharts").then((m) => m.StatsCharts), { ssr: false }));
import { Modal } from "@/components/Modal";
import { Skeleton, TableSkeleton } from "@/components/Skeleton";
import { AnimatePresence } from "framer-motion";
import { useErrores } from "./useErrores";
import { Totales } from "@/components/errores/Totales";
import { Filtros } from "@/components/errores/Filtros";
import { EtiquetaEstado, EtiquetaMotivo } from "@/components/errores/Etiquetas";
import { CargarMas } from "@/components/CargarMas";
import { descargarExcel } from "@/lib/descargar";
import { useNombresMarcados } from "@/lib/useNombresMarcados";


export default function Dashboard() {
  const { data: session } = useSession();
  const isAdmin = session?.user?.role === "admin";

  const {
    errores,
    resumen, serie, diaElegido,
    loading,
    loadingMore,
    hasMore,
    filtro,
    filtroMotivo,
    filtroSector,
    fechaFiltro,
    fechaHasta,
    search,
    setFiltro,
    setFiltroMotivo,
    setFiltroSector,
    setFechaFiltro,
    setFechaHasta,
    setSearch,
    fetchErrores,
    loadMore,
  } = useErrores({ defaultFiltro: "todos", persistFilters: true });

  const [sending, setSending] = useState(false);
  const [searchTyped, setSearchTyped] = useState("");
  const [editando, setEditando] = useState<ErrorCarga | null>(null);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [isBulkDeleting, setIsBulkDeleting] = useState(false);
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const { checkedNames, toggleNameHighlight } = useNombresMarcados();

  const filteredErrores = errores;

  // ✅ FIX: limpiar selección cuando cambian los filtros — evita eliminar registros
  // que el usuario ya no ve en pantalla
  useEffect(() => {
    setSelectedIds([]);
  }, [filtro, filtroMotivo, filtroSector, fechaFiltro, fechaHasta, search]);

  useEffect(() => {
    const timer = setTimeout(() => { setSearch(searchTyped); }, 400);
    return () => clearTimeout(timer);
  }, [searchTyped, setSearch]);

  const handleSelectAll = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.checked) setSelectedIds(filteredErrores.map((err) => err.id));
    else setSelectedIds([]);
  }, [filteredErrores]);

  const handleSelectOne = useCallback((id: number) => {
    setSelectedIds((prev) => prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]);
  }, []);

  const confirmBulkDelete = useCallback(async () => {
    const { error } = await supabase.from("error_carga").delete().in("id", selectedIds);
    if (error) { setIsBulkDeleting(false); toast.error("No se pudieron eliminar los registros."); return; }
    const count = selectedIds.length;
    setSelectedIds([]);
    setIsBulkDeleting(false);
    toast.success(`${count} registros eliminados correctamente.`);
    fetchErrores();
  }, [selectedIds, fetchErrores]);

  const handleBulkResolve = useCallback(async () => {
    const { error } = await supabase.from("error_carga").update({ resuelto: true }).in("id", selectedIds);
    if (error) { toast.error("No se pudieron actualizar los registros."); return; }
    const count = selectedIds.length;
    setSelectedIds([]);
    toast.success(`${count} registros marcados como resueltos.`);
    fetchErrores();
  }, [selectedIds, fetchErrores]);

  const toggleResuelto = useCallback(async (id: number, currentStatus: boolean) => {
    const newStatus = !currentStatus;
    const label = currentStatus ? "reabierto" : "resuelto";
    const { error } = await supabase.from("error_carga").update({ resuelto: newStatus }).eq("id", id);
    if (error) { toast.error("Error al actualizar el estado."); return; }
    toast.success(`Registro ${label}.`);
    fetchErrores();
  }, [fetchErrores]);

  const confirmDelete = useCallback(async (id: number) => {
    const { error } = await supabase.from("error_carga").delete().eq("id", id);
    if (!error) toast.success("Registro eliminado.");
    else toast.error("Error al eliminar.");
    setDeletingId(null);
    fetchErrores();
  }, [fetchErrores]);

  const handleDownload = useCallback(() => {
    const params = new URLSearchParams({
      filter: filtro,
      motivo: filtroMotivo,
      ...(fechaFiltro && { fecha: fechaFiltro }),
      ...(fechaHasta && { fechaHasta }),
      ...(filtroSector.trim() && { sector: filtroSector.trim() }),
      ...(search.trim() && { q: search.trim() }),
    });
    descargarExcel(`/api/exportar?${params}`, { nombre: `omisiones_${filtro}.xlsx` });
  }, [filtro, filtroMotivo, fechaFiltro, fechaHasta, filtroSector, search]);

  const handleSendEmail = useCallback(async () => {
    try {
      setSending(true);
      const res = await fetch("/api/enviar", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          filter: filtro,
          filterMotivo: filtroMotivo,
          fecha: fechaFiltro,
          fechaHasta: fechaHasta || undefined,
          sector: filtroSector.trim() || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Error al enviar el correo");
      toast.success("Correo enviado exitosamente.");
    } catch (e) {
      const err = e as Error;
      toast.error(`Error: ${err.message}`);
    } finally {
      setSending(false);
    }
  }, [filtro, filtroMotivo, fechaFiltro, fechaHasta, filtroSector]);

  const dateLabel = useMemo(() => {
    if (!fechaFiltro) return "Todos los registros";
    return fechaHasta
      ? `${format(new Date(fechaFiltro + "T12:00:00"), "d/M/yyyy")} – ${format(new Date(fechaHasta + "T12:00:00"), "d/M/yyyy")}`
      : format(new Date(fechaFiltro + "T12:00:00"), "EEEE d 'de' MMMM", { locale: es });
  }, [fechaFiltro, fechaHasta]);

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-xl font-semibold text-foreground tracking-tight">Gestión de Omisiones</h1>
          <p className="text-sm text-muted mt-0.5">{dateLabel}</p>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <button onClick={handleDownload} disabled={loading} className="flex items-center gap-2 px-3 py-2 rounded-lg border border-border text-sm text-muted hover:text-foreground hover:bg-black/[0.04] dark:hover:bg-white/[0.04] transition-colors disabled:opacity-50" title="Exportar Excel">
            <ExternalLink className="w-3.5 h-3.5" />
            <span className="text-xs hidden sm:inline">Exportar</span>
          </button>
          {isAdmin && (
            <>
              <Link href="/carga" className="flex items-center gap-2 bg-accent-gold hover:bg-accent-gold-dark text-white font-semibold py-2 px-4 rounded-lg transition-colors text-sm shadow-sm">Nuevo Registro</Link>
              <button onClick={handleSendEmail} disabled={sending || loading} className="flex items-center gap-2 px-3 py-2 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-xs font-medium text-emerald-600 dark:text-emerald-400 hover:bg-emerald-500/20 transition-colors disabled:opacity-50">
                {sending ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
                <span>Enviar Reporte</span>
              </button>
            </>
          )}
        </div>
      </div>

      <Totales registros={resumen} />

      {loading ? <Skeleton className="h-[300px]" /> : errores.length > 0 && <StatsCharts data={resumen} serie={serie} diaElegido={diaElegido} />}

      <Filtros
        filtro={filtro} filtroMotivo={filtroMotivo} filtroSector={filtroSector} fechaFiltro={fechaFiltro} fechaHasta={fechaHasta}
        setFiltro={setFiltro} setFiltroMotivo={setFiltroMotivo} setFiltroSector={setFiltroSector} setFechaFiltro={setFechaFiltro} setFechaHasta={setFechaHasta}
      />

      <div className="flex items-center gap-2">
        <div className="relative max-w-xs w-full">
          <Search className="w-3.5 h-3.5 text-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input type="text" value={searchTyped} onChange={(e) => setSearchTyped(e.target.value)} placeholder="Buscar por nombre, legajo..." className="w-full pl-9 pr-3 border border-border rounded-lg py-2 text-xs font-medium text-foreground placeholder:text-muted focus:ring-2 focus:ring-accent-gold/30 focus:border-accent-gold outline-none transition bg-background" />
        </div>
      </div>

      {/* Bulk actions bar */}
      {isAdmin && selectedIds.length > 0 && (
        <div className="flex items-center gap-3 px-4 py-3 bg-red-500/5 border border-red-500/20 rounded-xl animate-in fade-in duration-200">
          <span className="text-xs font-medium text-red-500">{selectedIds.length} seleccionados</span>
          <div className="flex gap-2 ml-auto">
            <button onClick={handleBulkResolve} className="flex items-center gap-2 px-3 py-2 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-xs font-medium text-emerald-600 dark:text-emerald-400 hover:bg-emerald-500/20 transition-colors">
              <CheckCheck className="w-3.5 h-3.5" />
              Resolver todos
            </button>
            <button onClick={() => setIsBulkDeleting(true)} className="flex items-center gap-2 px-3 py-2 rounded-lg bg-red-500/10 border border-red-500/20 text-xs font-medium text-red-500 hover:bg-red-500/20 transition-colors">
              <Trash2 className="w-3.5 h-3.5" />
              Eliminar todos
            </button>
          </div>
        </div>
      )}

      {/* Table */}
      <div className="bg-card border border-border rounded-xl overflow-hidden">
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="text-[11px] font-medium text-muted uppercase tracking-wide bg-background border-b border-border">
              <tr>
                {isAdmin && (
                  <th className="px-5 py-3.5 w-12 text-center">
                    <input
                      type="checkbox"
                      onChange={handleSelectAll}
                      checked={selectedIds.length === filteredErrores.length && filteredErrores.length > 0}
                      className="rounded border-border text-accent-gold focus:ring-accent-gold"
                    />
                  </th>
                )}
                <th className="px-5 py-3.5">Estado</th>
                <th className="px-5 py-3.5">Fecha</th>
                <th className="px-5 py-3.5">Empleado</th>
                <th className="px-5 py-3.5">Motivo</th>
                <th className="px-5 py-3.5 text-right">Acción</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {loading ? (
                <tr><td colSpan={6} className="py-12"><TableSkeleton rows={5} /></td></tr>
              ) : filteredErrores.length === 0 ? (
                <tr><td colSpan={6} className="py-16 text-center text-sm text-muted">No se encontraron registros</td></tr>
              ) : filteredErrores.map((err) => (
                <tr key={err.id} className={`hover:bg-black/[0.03] dark:hover:bg-white/[0.03] transition-colors group ${err.resuelto ? "opacity-60" : ""}`}>
                  {isAdmin && (
                    <td className="px-5 text-center">
                      <input type="checkbox" checked={selectedIds.includes(err.id)} onChange={() => handleSelectOne(err.id)} className="rounded border-border text-accent-gold focus:ring-accent-gold" />
                    </td>
                  )}
                  <td className="px-5 py-3.5">
                    <EtiquetaEstado resuelto={err.resuelto} />
                  </td>
                  <td className="px-5 py-3.5 font-medium text-xs whitespace-nowrap">{format(new Date(err.fecha.split("T")[0] + "T12:00:00"), "dd MMM yyyy")}</td>
                  <td className="px-5 py-3.5 font-medium text-sm">{err.nombre_apellido}</td>
                  <td className="px-5 py-3.5"><EtiquetaMotivo motivo={err.motivo_error} /></td>
                  <td className="px-5 py-3.5 text-right">
                    <div className="flex items-center justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button onClick={() => toggleResuelto(err.id, err.resuelto)} className="p-1.5 hover:bg-black/[0.05] dark:hover:bg-white/[0.05] rounded-md text-muted hover:text-accent-gold transition-all">
                        {err.resuelto ? <Clock className="w-3.5 h-3.5" /> : <CheckCircle2 className="w-3.5 h-3.5" />}
                      </button>
                      {isAdmin && (
                        <>
                          <button onClick={() => setEditando(err)} className="p-1.5 hover:bg-black/[0.05] dark:hover:bg-white/[0.05] rounded-md text-muted hover:text-accent-gold transition-all"><Pencil className="w-3.5 h-3.5" /></button>
                          <button onClick={() => setDeletingId(err.id)} className="p-1.5 hover:bg-red-500/10 rounded-md text-muted hover:text-red-500 transition-all"><Trash2 className="w-3.5 h-3.5" /></button>
                        </>
                      )}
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
            <div className="p-10 text-center text-sm text-muted">Cargando...</div>
          ) : filteredErrores.length === 0 ? (
            <div className="p-12 text-center text-sm text-muted">No hay registros</div>
          ) : filteredErrores.map((err) => (
            <div key={err.id} className={`p-4 space-y-3 ${err.resuelto ? "opacity-60" : ""}`}>
              <div className="flex justify-between items-start">
                <div>
                  <p className="text-xs text-muted">{format(new Date(err.fecha.split("T")[0] + "T12:00:00"), "dd MMM yyyy")}</p>
                  <h4 className="font-medium text-sm mt-0.5">{err.nombre_apellido}</h4>
                </div>
                <button onClick={() => toggleResuelto(err.id, err.resuelto)} className={`text-[11px] font-medium border rounded-lg px-2 py-1 ${err.resuelto ? "text-emerald-500 border-emerald-500/20" : "text-accent-gold border-accent-gold/20"}`}>
                  {err.resuelto ? "Resuelto" : "Resolver"}
                </button>
              </div>
              <div className="flex justify-between items-center">
                <EtiquetaMotivo motivo={err.motivo_error} />
                {isAdmin && (
                  <div className="flex gap-1">
                    <button onClick={() => setEditando(err)} className="p-2 border border-border rounded-lg text-muted hover:text-accent-gold transition-all"><Pencil className="w-3.5 h-3.5" /></button>
                    <button onClick={() => setDeletingId(err.id)} className="p-2 border border-border rounded-lg text-muted hover:text-red-500 transition-all"><Trash2 className="w-3.5 h-3.5" /></button>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>

        {!loading && hasMore && errores.length > 0 && <CargarMas cargando={loadingMore} onClick={loadMore} />}
      </div>

      <Modal isOpen={deletingId !== null} onClose={() => setDeletingId(null)} title="¿Eliminar registro?" type="danger" onConfirm={() => deletingId && confirmDelete(deletingId)} />
      <Modal isOpen={isBulkDeleting} onClose={() => setIsBulkDeleting(false)} title={`¿Eliminar ${selectedIds.length} elementos?`} type="danger" onConfirm={confirmBulkDelete} />

      <AnimatePresence>
        {editando && (
          <EditarRegistro
            key={editando.id}
            registro={editando}
            onClose={() => setEditando(null)}
            onGuardado={() => { setEditando(null); fetchErrores(); }}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
