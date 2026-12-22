"use client";

import { X } from "lucide-react";
import { CargaFormulario } from "@/components/carga/CargaFormulario";
import { useCargaForm } from "../useCargaForm";

export default function MiniCargaPage() {
  const f = useCargaForm();

  return (
    <div className="min-h-screen bg-background p-3 space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-base font-semibold text-foreground tracking-tight">Mini Omisiones</h1>
        <button type="button" onClick={() => window.close()} aria-label="Cerrar" className="p-2 rounded-lg text-muted hover:text-foreground">
          <X className="w-4 h-4" />
        </button>
      </div>
      <CargaFormulario f={f} onCancelar={() => window.close()} botonFijo />
    </div>
  );
}
