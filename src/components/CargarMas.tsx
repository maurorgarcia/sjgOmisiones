import { Loader2 } from "lucide-react";

export function CargarMas({ cargando, onClick }: { cargando: boolean; onClick: () => void }) {
  return (
    <div className="border-t border-border py-4 flex justify-center">
      <button
        type="button"
        onClick={onClick}
        disabled={cargando}
        className="flex items-center gap-2 px-5 py-2 rounded-lg border border-border text-sm font-medium text-muted hover:text-foreground transition-all disabled:opacity-50"
      >
        {cargando && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
        {cargando ? "Cargando…" : "Cargar más"}
      </button>
    </div>
  );
}
