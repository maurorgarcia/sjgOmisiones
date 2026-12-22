"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Maximize2 } from "lucide-react";
import { supabase } from "@/lib/supabase";
import { abrirVentana } from "@/lib/ventana";
import { hoyLocal } from "@/lib/fecha";
import { CargaFormulario } from "@/components/carga/CargaFormulario";
import { useCargaForm } from "./useCargaForm";
import type { ErrorCarga } from "@/types";

export default function CargaPage() {
  const router = useRouter();
  const f = useCargaForm();
  const [recentEntries, setRecentEntries] = useState<ErrorCarga[] | null>(null);

  const fetchRecent = useCallback(async () => {
    const hoy = hoyLocal();
    const { data } = await supabase
      .from("error_carga")
      .select("*")
      .gte("fecha", `${hoy}T00:00:00.000Z`)
      .lte("fecha", `${hoy}T23:59:59.999Z`)
      .order("created_at", { ascending: false })
      .limit(5);
    setRecentEntries(data ?? []);
  }, []);

  // Se vuelve a pedir después de cada guardado
  useEffect(() => {
    if (!f.loading) fetchRecent();
  }, [fetchRecent, f.loading]);

  return (
    <div>
      <div className="mb-5 flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold text-foreground tracking-tight">Gestión de Omisiones</h1>
          <p className="text-sm text-muted mt-0.5">Panel de carga de errores de fichaje</p>
        </div>
        <button
          type="button"
          onClick={() => abrirVentana("/carga/mini", "MiniCarga")}
          className="flex items-center gap-2 px-3 py-2 rounded-lg border border-border text-sm text-muted hover:text-foreground hover:bg-black/[0.04] dark:hover:bg-white/[0.04] transition-colors"
        >
          <Maximize2 className="w-3.5 h-3.5" />
          <span className="hidden sm:inline text-xs">Modo Ventana</span>
        </button>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-[minmax(0,1fr)_360px] gap-5 items-start">
        <CargaFormulario f={f} onCancelar={() => router.push("/")} />

        <div>
          <h2 className="text-xs font-medium text-muted uppercase tracking-wide mb-3">Cargados hoy</h2>
          {recentEntries === null ? (
            <div className="h-12 bg-card border border-border rounded-lg animate-pulse" />
          ) : recentEntries.length === 0 ? (
            <p className="text-xs text-muted text-center py-4">Sin registros cargados hoy</p>
          ) : (
            <div className="grid grid-cols-1 gap-2">
              {recentEntries.map((err) => (
                <div key={err.id} className="bg-card border border-border rounded-lg px-4 py-3 flex items-center justify-between hover:border-accent-gold/30 transition-colors">
                  <div className="flex items-center gap-3">
                    <div className="w-7 h-7 rounded-md bg-accent-gold/10 flex items-center justify-center text-[11px] font-semibold text-accent-gold uppercase">
                      {err.nombre_apellido.slice(0, 2)}
                    </div>
                    <div>
                      <p className="text-xs font-medium text-foreground truncate max-w-[200px]">{err.nombre_apellido}</p>
                      <p className="text-[11px] text-muted">{err.motivo_error}</p>
                    </div>
                  </div>
                  <span className="text-[11px] text-muted font-mono">{err.ot || "—"}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
