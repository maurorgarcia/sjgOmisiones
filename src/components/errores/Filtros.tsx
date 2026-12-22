import { Building2, Calendar } from "lucide-react";
import { MOTIVO_COLORS } from "@/types";
import type { useErrores } from "@/app/useErrores";

type Props = Pick<
  ReturnType<typeof useErrores>,
  | "filtro" | "filtroMotivo" | "filtroSector" | "fechaFiltro" | "fechaHasta"
  | "setFiltro" | "setFiltroMotivo" | "setFiltroSector" | "setFechaFiltro" | "setFechaHasta"
>;

const campo =
  "py-2 rounded-lg border border-border text-xs font-medium focus:ring-2 focus:ring-accent-gold/30 focus:border-accent-gold outline-none transition bg-background";
const campoFecha = `${campo} w-full sm:w-auto text-foreground [color-scheme:light] dark:[color-scheme:dark]`;

export function Filtros(p: Props) {
  return (
    <div className="bg-card border border-border rounded-xl p-4">
      <div className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-3">
        <select value={p.filtroMotivo} onChange={(e) => p.setFiltroMotivo(e.target.value)} aria-label="Motivo" className={`${campo} px-3 text-muted cursor-pointer appearance-none`}>
          <option value="todos">Todos los motivos</option>
          {Object.keys(MOTIVO_COLORS).map((m) => <option key={m} value={m}>{m}</option>)}
        </select>
        <div className="relative min-w-[140px]">
          <Building2 className="w-3.5 h-3.5 text-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input type="text" value={p.filtroSector} onChange={(e) => p.setFiltroSector(e.target.value)} placeholder="Sector..." className={`${campo} w-full pl-9 pr-3 text-foreground placeholder:text-muted`} />
        </div>
        <div className="relative">
          <Calendar className="w-3.5 h-3.5 text-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input type="date" value={p.fechaFiltro} onChange={(e) => p.setFechaFiltro(e.target.value)} aria-label="Desde" className={`${campoFecha} pl-9 pr-3`} />
        </div>
        <span className="text-xs text-muted hidden sm:inline">–</span>
        <input type="date" value={p.fechaHasta} min={p.fechaFiltro} onChange={(e) => p.setFechaHasta(e.target.value)} title="Hasta (opcional)" aria-label="Hasta (opcional)" className={`${campoFecha} px-3`} />
        <select value={p.filtro} onChange={(e) => p.setFiltro(e.target.value as Props["filtro"])} aria-label="Estado" className={`${campo} px-3 text-muted cursor-pointer`}>
          <option value="todos">Todos los estados</option>
          <option value="pendientes">Pendientes</option>
          <option value="resueltos">Resueltos</option>
        </select>
        <button
          type="button"
          onClick={() => { p.setFechaFiltro(""); p.setFechaHasta(""); p.setFiltro("todos"); }}
          className="text-xs font-medium text-accent-gold hover:text-accent-gold-dark transition-colors px-3 py-2 rounded-lg border border-border hover:bg-accent-gold/5"
        >
          Ver Histórico
        </button>
      </div>
    </div>
  );
}
