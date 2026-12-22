"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Maximize2 } from "lucide-react";
import { motion } from "framer-motion";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import { supabase } from "@/lib/supabase";
import { abrirVentana } from "@/lib/ventana";
import { FaltanteFormulario } from "@/components/faltantes/FaltanteFormulario";
import type { Faltante } from "@/types";

type Reciente = Pick<Faltante, "id" | "nombre_apellido" | "fecha" | "sector" | "motivo">;

export default function CargaFaltantePage() {
  const router = useRouter();
  const [recentFaltantes, setRecentFaltantes] = useState<Reciente[] | null>(null);

  const fetchRecent = useCallback(async () => {
    const { data } = await supabase
      .from("faltantes")
      .select("id, nombre_apellido, fecha, sector, motivo")
      .order("created_at", { ascending: false })
      .limit(5);
    setRecentFaltantes(data ?? []);
  }, []);

  useEffect(() => { fetchRecent(); }, [fetchRecent]);

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-3">
          <button
            onClick={() => router.back()}
            className="p-1.5 text-muted hover:text-foreground hover:bg-black/[0.05] dark:hover:bg-white/[0.05] rounded-lg transition-all"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div>
            <h1 className="text-xl font-semibold text-foreground tracking-tight">Registrar Faltante</h1>
            <p className="text-sm text-muted mt-0.5">Anote personas que faltan en la planilla o sistema.</p>
          </div>
        </div>
        <button
          onClick={() => abrirVentana("/faltantes/mini", "MiniFaltantes")}
          className="flex items-center gap-2 px-3 py-2 rounded-lg border border-border text-sm text-muted hover:text-foreground hover:bg-black/[0.04] dark:hover:bg-white/[0.04] transition-colors"
        >
          <Maximize2 className="w-3.5 h-3.5" />
          <span className="hidden sm:inline text-xs">Modo Ventana</span>
        </button>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-[minmax(0,1fr)_360px] gap-5 items-start">
      <FaltanteFormulario onGuardado={fetchRecent} />

      {/* Últimos cargados */}
      <div className="space-y-3">
        <h2 className="text-xs font-medium text-muted uppercase tracking-wide">Últimos cargados</h2>
        {recentFaltantes === null ? (
          <div className="h-12 bg-card border border-border rounded-lg animate-pulse" />
        ) : recentFaltantes.length === 0 ? (
          <p className="text-xs text-muted text-center py-4">Sin registros recientes</p>
        ) : (
          <div className="space-y-2">
            {recentFaltantes.map((f, i) => (
              <motion.div
                key={f.id}
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.05 }}
                className="bg-card border border-border rounded-lg px-4 py-3 flex items-center justify-between hover:border-accent-gold/30 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <div className="w-7 h-7 rounded-md bg-accent-gold/10 flex items-center justify-center text-[11px] font-semibold text-accent-gold uppercase">
                    {f.nombre_apellido.slice(0, 2)}
                  </div>
                  <div>
                    <p className="text-xs font-medium text-foreground">{f.nombre_apellido}</p>
                    <p className="text-[11px] text-muted">{f.sector || "Sin sector"}{f.motivo ? ` · ${f.motivo}` : ""}</p>
                  </div>
                </div>
                <span className="text-[11px] text-muted font-mono">
                  {format(new Date(f.fecha), "dd MMM", { locale: es })}
                </span>
              </motion.div>
            ))}
          </div>
        )}
      </div>
      </div>
    </div>
  );
}
