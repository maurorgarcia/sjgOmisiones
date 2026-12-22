"use client";

import { X } from "lucide-react";
import { FaltanteFormulario } from "@/components/faltantes/FaltanteFormulario";

export default function MiniCargaFaltante() {
  return (
    <div className="min-h-screen bg-background p-3 space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-base font-semibold text-foreground tracking-tight">Mini Faltantes</h1>
        <button type="button" onClick={() => window.close()} aria-label="Cerrar" className="p-2 rounded-lg text-muted hover:text-foreground">
          <X className="w-4 h-4" />
        </button>
      </div>
      <FaltanteFormulario />
    </div>
  );
}
