"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { toast } from "sonner";
import { X, Loader2, CheckCheck } from "lucide-react";
import { supabase } from "@/lib/supabase";
import { MOTIVOS, CONTRATOS, type ErrorCarga, type HourMods } from "@/types";
import { HorasDetalle, type Horas } from "@/components/HorasDetalle";
import { fieldLabel, cajaCampo, inputCls, FieldError, Input, Select } from "@/components/campos";

const DIAS = ["DOMINGO", "LUNES", "MARTES", "MIERCOLES", "JUEVES", "VIERNES", "SABADO"];

const mods = (insa?: boolean, polu?: boolean, noct?: boolean): HourMods => ({ insa: !!insa, polu: !!polu, noct: !!noct });
const numero = (texto: string) => (texto ? parseFloat(texto) : null);

interface Props {
  registro: ErrorCarga;
  onClose: () => void;
  onGuardado: () => void;
}

// Permite cambiar todo lo que se carga en un registro
export function EditarRegistro({ registro, onClose, onGuardado }: Props) {
  const [desdeInicial = "", hastaInicial = ""] = (registro.horario || "").split(" a ");
  const [datos, setDatos] = useState({
    fecha: registro.fecha.split("T")[0],
    nombre_apellido: registro.nombre_apellido || "",
    legajo: registro.legajo || "",
    contrato: registro.contrato || "",
    motivo_error: registro.motivo_error || "",
    ot: registro.ot || "",
    sector: registro.sector || "",
    desde: desdeInicial,
    hasta: hastaInicial,
    notas: registro.notas || "",
  });
  const [horas, setHoras] = useState<Horas>({
    horasNormales: registro.horas_normales?.toString() ?? "",
    horas50: registro.horas_50?.toString() ?? "",
    horas100: registro.horas_100?.toString() ?? "",
    hsNormalesMods: mods(registro.hs_normales_insa, registro.hs_normales_polu, registro.hs_normales_noct),
    hs50Mods: mods(registro.hs_50_insa, registro.hs_50_polu, registro.hs_50_noct),
    hs100Mods: mods(registro.hs_100_insa, registro.hs_100_polu, registro.hs_100_noct),
  });
  const [errorOT, setErrorOT] = useState("");
  const [guardando, setGuardando] = useState(false);

  const poner = (cambios: Partial<typeof datos>) => setDatos((d) => ({ ...d, ...cambios }));

  const guardar = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!datos.fecha || !datos.nombre_apellido.trim() || !datos.legajo.trim()) {
      toast.error("Fecha, nombre y legajo son obligatorios.");
      return;
    }
    // Los registros viejos con una OT distinta se pueden guardar mientras no se la toque
    const ot = datos.ot.trim();
    if (ot && ot !== registro.ot && !/^\d{8,12}$/.test(ot)) {
      setErrorOT("8-12 dígitos.");
      return;
    }

    setGuardando(true);
    const [anio, mes, dia] = datos.fecha.split("-").map(Number);
    const { error } = await supabase
      .from("error_carga")
      .update({
        fecha: `${datos.fecha}T12:00:00.000Z`,
        dia_semana: DIAS[new Date(anio, mes - 1, dia).getDay()],
        nombre_apellido: datos.nombre_apellido.trim().toUpperCase(),
        legajo: datos.legajo.trim(),
        contrato: datos.contrato || null,
        motivo_error: datos.motivo_error,
        ot: ot || null,
        sector: datos.sector.trim(),
        horario: datos.desde || datos.hasta ? `${datos.desde} a ${datos.hasta}` : null,
        notas: datos.notas.trim() || null,
        horas_normales: numero(horas.horasNormales),
        hs_normales_insa: horas.hsNormalesMods.insa,
        hs_normales_polu: horas.hsNormalesMods.polu,
        hs_normales_noct: horas.hsNormalesMods.noct,
        horas_50: numero(horas.horas50),
        hs_50_insa: horas.hs50Mods.insa,
        hs_50_polu: horas.hs50Mods.polu,
        hs_50_noct: horas.hs50Mods.noct,
        horas_100: numero(horas.horas100),
        hs_100_insa: horas.hs100Mods.insa,
        hs_100_polu: horas.hs100Mods.polu,
        hs_100_noct: horas.hs100Mods.noct,
      })
      .eq("id", registro.id);
    setGuardando(false);

    if (error) {
      toast.error("Error al actualizar: " + error.message);
      return;
    }
    toast.success("Registro actualizado correctamente.");
    onGuardado();
  };

  return (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 8 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 8 }}
        transition={{ duration: 0.15 }}
        className="bg-card border border-border rounded-xl shadow-xl p-6 max-w-3xl w-full max-h-[90vh] overflow-y-auto"
      >
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-base font-semibold text-foreground">Editar Registro</h2>
          <button type="button" onClick={onClose} aria-label="Cerrar" className="p-1.5 rounded-lg text-muted hover:text-foreground">
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={guardar} className="space-y-4" noValidate>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div>
                <label className={fieldLabel}>Nombre Completo</label>
                <Input type="text" value={datos.nombre_apellido} onChange={(e) => poner({ nombre_apellido: e.target.value.toUpperCase() })} />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className={fieldLabel}>Legajo</label>
                  <Input type="text" value={datos.legajo} onChange={(e) => poner({ legajo: e.target.value })} />
                </div>
                <div>
                  <label className={fieldLabel}>Contrato</label>
                  <Select value={datos.contrato} onChange={(e) => poner({ contrato: e.target.value })}>
                    <option value="">Sin contrato</option>
                    {CONTRATOS.map((c) => <option key={c} value={c}>{c}</option>)}
                  </Select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className={fieldLabel}>Fecha</label>
                  <Input type="date" value={datos.fecha} onChange={(e) => poner({ fecha: e.target.value })} />
                </div>
                <div>
                  <label className={fieldLabel}>Sector</label>
                  <Input type="text" value={datos.sector} onChange={(e) => poner({ sector: e.target.value.toUpperCase() })} />
                </div>
              </div>
              <div>
                <label className={fieldLabel}>Motivo</label>
                <Select value={datos.motivo_error} onChange={(e) => poner({ motivo_error: e.target.value })}>
                  {MOTIVOS.map((m) => <option key={m} value={m}>{m}</option>)}
                </Select>
              </div>
              <div>
                <label className={fieldLabel}>Número de OT</label>
                <Input
                  type="text"
                  value={datos.ot}
                  hasError={!!errorOT}
                  onChange={(e) => { poner({ ot: e.target.value.replace(/\D/g, "").slice(0, 12) }); setErrorOT(""); }}
                />
                <FieldError msg={errorOT} />
              </div>
              <div>
                <label className={fieldLabel}>Horario</label>
                <div className="grid grid-cols-2 gap-2">
                  <Input type="time" aria-label="Entrada" value={datos.desde} onChange={(e) => poner({ desde: e.target.value })} />
                  <Input type="time" aria-label="Salida" value={datos.hasta} onChange={(e) => poner({ hasta: e.target.value })} />
                </div>
              </div>
            </div>

            <div className="bg-background border border-border rounded-lg p-4">
              <HorasDetalle valores={horas} onChange={(cambios) => setHoras((h) => ({ ...h, ...cambios }))} />
            </div>
          </div>

          <div>
            <label className={fieldLabel}>Notas</label>
            <div className={`${cajaCampo()} h-auto py-2.5`}>
              <textarea value={datos.notas} onChange={(e) => poner({ notas: e.target.value })} rows={2} className={`${inputCls} resize-none`} />
            </div>
          </div>

          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose} className="flex-1 py-2.5 text-sm font-medium text-muted border border-border rounded-lg hover:bg-black/[0.04] dark:hover:bg-white/[0.04] transition-all">
              Cancelar
            </button>
            <button type="submit" disabled={guardando} className="flex-[2] py-2.5 bg-accent-gold hover:bg-accent-gold-dark text-white text-sm font-semibold rounded-lg transition-all flex items-center justify-center gap-2 disabled:opacity-50 shadow-sm">
              {guardando ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCheck className="w-4 h-4" />}
              Guardar Cambios
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
}
