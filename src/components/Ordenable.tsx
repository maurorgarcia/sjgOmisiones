import { ArrowUp, ArrowDown, ArrowUpDown, X } from "lucide-react";
import type { Criterio } from "@/lib/useOrden";

// Encabezado de columna ordenable; el número indica la prioridad cuando hay varias
export function Ordenable({ campo, etiqueta, orden, onClick }: {
  campo: string;
  etiqueta: string;
  orden: Criterio[];
  onClick: (campo: string) => void;
}) {
  const i = orden.findIndex((c) => c.key === campo);
  const Icono = i < 0 ? ArrowUpDown : orden[i].direction === "asc" ? ArrowUp : ArrowDown;

  return (
    <th className="px-5 py-3.5">
      <button
        type="button"
        onClick={() => onClick(campo)}
        title="Clic: ascendente, descendente, quitar. Podés combinar columnas."
        className={`flex items-center gap-1.5 uppercase hover:text-foreground transition-colors ${i >= 0 ? "text-accent-gold" : ""}`}
      >
        {etiqueta}
        <Icono className={`w-3 h-3 ${i < 0 ? "opacity-30" : ""}`} />
        {i >= 0 && orden.length > 1 && <span className="text-[11px]">{i + 1}</span>}
      </button>
    </th>
  );
}

export function QuitarOrden({ orden, onClick }: { orden: Criterio[]; onClick: () => void }) {
  if (orden.length === 0) return null;
  return (
    <button type="button" onClick={onClick} className="hidden md:flex ml-auto items-center gap-1 text-xs text-muted hover:text-foreground transition-colors">
      <X className="w-3 h-3" /> Quitar orden
    </button>
  );
}
