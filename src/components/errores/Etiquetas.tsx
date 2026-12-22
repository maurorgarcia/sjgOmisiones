import { CheckCircle2, Clock } from "lucide-react";
import { MOTIVO_COLORS } from "@/types";

const base = "rounded-full text-[11px] font-medium border";

export function EtiquetaMotivo({ motivo }: { motivo: string }) {
  const color = MOTIVO_COLORS[motivo] ?? "bg-slate-500/10 text-slate-700 dark:text-slate-400 border-slate-500/20";
  return <span className={`inline-flex items-center px-2.5 py-1 ${base} ${color}`}>{motivo}</span>;
}

export function EtiquetaEstado({ resuelto }: { resuelto: boolean }) {
  const color = resuelto
    ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20"
    : "bg-accent-gold/10 text-accent-gold border-accent-gold/20";
  return (
    <span className={`inline-flex items-center gap-1.5 py-1 px-2.5 ${base} ${color}`}>
      {resuelto ? <CheckCircle2 className="w-3 h-3" /> : <Clock className="w-3 h-3" />}
      {resuelto ? "Resuelto" : "Pendiente"}
    </span>
  );
}
