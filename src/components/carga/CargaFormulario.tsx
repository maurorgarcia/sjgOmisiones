"use client";

import { CheckCircle2, Loader2, Plus, Trash2, ArrowRight, ArrowLeft } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { MOTIVOS, CONTRATOS } from "@/types";
import type { useCargaForm } from "@/app/carga/useCargaForm";
import { EmpleadoSearch } from "@/components/EmpleadoSearch";
import { HorasDetalle } from "@/components/HorasDetalle";
import { fieldLabel, cajaCampo, inputCls, FieldError, Input, Select } from "@/components/campos";

interface Props {
  f: ReturnType<typeof useCargaForm>;
  onCancelar: () => void;
  botonFijo?: boolean;
}

// Usado por la pantalla de carga de errores y por su ventana mini
export function CargaFormulario({ f, onCancelar, botonFijo }: Props) {
  const activeOT = f.ots[f.activeOTIndex];

  return (
    <form onSubmit={f.handleSubmit} className="space-y-4" noValidate>
      {/* Empleado y datos */}
      <div className="bg-card border border-border rounded-xl p-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <EmpleadoSearch sel={f.sel} errors={f.errors} />
          <div className="space-y-4">
            <div>
              <label className={fieldLabel}>Fecha del Registro</label>
              <Input type="date" required value={f.fecha} onChange={(e) => f.setFecha(e.target.value)} />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className={fieldLabel}>Contrato</label>
                <Select
                  required
                  value={f.contrato}
                  onChange={(e) => { f.setContrato(e.target.value); f.setErrors((err) => ({ ...err, contrato: "" })); }}
                  hasError={!!f.errors.contrato}
                >
                  <option value="">Seleccionar...</option>
                  {CONTRATOS.map((c) => <option key={c} value={c}>{c}</option>)}
                </Select>
                <FieldError msg={f.errors.contrato} />
              </div>
              <div>
                <label className={fieldLabel}>Sector</label>
                <Input
                  type="text"
                  value={f.sector}
                  onChange={(e) => { f.setSector(e.target.value.toUpperCase()); f.setErrors((err) => ({ ...err, sector: "" })); }}
                  hasError={!!f.errors.sector}
                  placeholder="Ej: Planta A"
                />
                <FieldError msg={f.errors.sector} />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Varias OT */}
      <div className="bg-card border border-border rounded-xl overflow-hidden">
        <div className="bg-background border-b border-border px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-hide">
            {f.ots.map((ot, idx) => (
              <button
                key={ot.id}
                type="button"
                onClick={() => f.setActiveOTIndex(idx)}
                className={`flex-shrink-0 px-4 py-1.5 rounded-md text-xs font-medium transition-all ${
                  f.activeOTIndex === idx
                    ? "bg-accent-gold text-white shadow-sm"
                    : "text-muted hover:text-foreground hover:bg-black/[0.05] dark:hover:bg-white/[0.05]"
                }`}
              >
                OT {idx + 1}
                {f.errors[`motivo_${idx}`] || f.errors[`ot_${idx}`] || f.errors[`horarioDesde_${idx}`] || f.errors[`horarioHasta_${idx}`] ? (
                  <span className="ml-1.5 inline-block w-1.5 h-1.5 bg-red-500 rounded-full align-middle" />
                ) : null}
              </button>
            ))}
            <button
              type="button"
              onClick={f.addOT}
              className="flex-shrink-0 flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium text-muted hover:text-accent-gold border border-dashed border-border hover:border-accent-gold/40 transition-all ml-1"
            >
              <Plus className="w-3 h-3" />
              Nueva OT
            </button>
          </div>
          {f.ots.length > 1 && (
            <button
              type="button"
              onClick={() => f.removeOT(activeOT.id)}
              aria-label="Quitar OT"
              className="p-1.5 rounded-md text-muted hover:text-red-500 transition-all ml-2"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        <div className="p-6">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeOT.id}
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.15 }}
              className="grid grid-cols-1 md:grid-cols-2 gap-6"
            >
              <div className="space-y-4">
                <div>
                  <label className={fieldLabel}>Motivo</label>
                  <Select
                    required
                    value={activeOT.motivo}
                    onChange={(e) => f.updateOT(activeOT.id, { motivo: e.target.value })}
                    hasError={!!f.errors[`motivo_${f.activeOTIndex}`]}
                  >
                    <option value="">Seleccionar motivo...</option>
                    {MOTIVOS.map((m) => <option key={m} value={m}>{m}</option>)}
                  </Select>
                  <FieldError msg={f.errors[`motivo_${f.activeOTIndex}`]} />
                </div>
                <div>
                  <label className={fieldLabel}>
                    Número de OT {activeOT.motivo === "OT Inexistente" && <span className="normal-case font-normal">(No aplica)</span>}
                  </label>
                  <Input
                    type="text"
                    value={activeOT.ot}
                    onChange={(e) => f.updateOT(activeOT.id, { ot: e.target.value.replace(/\D/g, "").slice(0, 12) })}
                    disabled={activeOT.motivo === "OT Inexistente"}
                    hasError={!!f.errors[`ot_${f.activeOTIndex}`]}
                    className="disabled:opacity-30"
                    placeholder="Ej: 0012300456"
                  />
                  <FieldError msg={f.errors[`ot_${f.activeOTIndex}`]} />
                </div>
                <div>
                  <label className={fieldLabel}>Horario (OT {f.activeOTIndex + 1})</label>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <Input
                        type="time"
                        value={activeOT.horarioDesde}
                        onChange={(e) => f.updateOT(activeOT.id, { horarioDesde: e.target.value })}
                        hasError={!!f.errors[`horarioDesde_${f.activeOTIndex}`]}
                      />
                      <FieldError msg={f.errors[`horarioDesde_${f.activeOTIndex}`]} />
                    </div>
                    <div>
                      <Input
                        type="time"
                        value={activeOT.horarioHasta}
                        onChange={(e) => f.updateOT(activeOT.id, { horarioHasta: e.target.value })}
                        hasError={!!f.errors[`horarioHasta_${f.activeOTIndex}`]}
                      />
                      <FieldError msg={f.errors[`horarioHasta_${f.activeOTIndex}`]} />
                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-background border border-border rounded-lg p-4">
                <HorasDetalle valores={activeOT} onChange={(cambios) => f.updateOT(activeOT.id, cambios)} />
              </div>
            </motion.div>
          </AnimatePresence>
        </div>

        {f.ots.length > 1 && (
          <div className="px-6 pb-4 flex items-center justify-between text-xs font-medium text-muted border-t border-border pt-3">
            <div className="flex gap-3">
              {f.activeOTIndex > 0 && (
                <button type="button" onClick={() => f.setActiveOTIndex(f.activeOTIndex - 1)} className="flex items-center gap-1 hover:text-foreground transition-colors">
                  <ArrowLeft className="w-3 h-3" /> Anterior
                </button>
              )}
              {f.activeOTIndex < f.ots.length - 1 && (
                <button type="button" onClick={() => f.setActiveOTIndex(f.activeOTIndex + 1)} className="flex items-center gap-1 hover:text-foreground transition-colors">
                  Siguiente <ArrowRight className="w-3 h-3" />
                </button>
              )}
            </div>
            <span>OT {f.activeOTIndex + 1} de {f.ots.length}</span>
          </div>
        )}
      </div>

      {/* Notas */}
      <div className="bg-card border border-border rounded-xl p-6">
        <label className={fieldLabel}>Notas adicionales</label>
        <div className={`${cajaCampo()} h-auto py-2.5`}>
          <textarea
            value={f.notas}
            onChange={(e) => f.setNotas(e.target.value)}
            rows={2}
            placeholder="Observaciones relevantes para el cierre..."
            className={`${inputCls} resize-none`}
          />
        </div>
      </div>

      {/* Botones */}
      <div className={`flex items-center justify-between gap-3 ${botonFijo ? "sticky bottom-0 bg-background py-3" : ""}`}>
        <button
          type="button"
          onClick={onCancelar}
          className="px-4 py-2 rounded-lg border border-border text-sm font-medium text-muted hover:text-foreground hover:bg-black/[0.04] dark:hover:bg-white/[0.04] transition-colors"
        >
          Cancelar
        </button>
        <button
          type="submit"
          disabled={f.loading}
          className="flex-1 max-w-xs bg-accent-gold hover:bg-accent-gold-dark text-white font-semibold py-2.5 px-6 rounded-lg transition-colors disabled:opacity-50 flex items-center justify-center gap-2 text-sm shadow-sm"
        >
          {f.loading ? (
            <><Loader2 className="w-4 h-4 animate-spin" /><span>Procesando...</span></>
          ) : (
            <><CheckCircle2 className="w-4 h-4 opacity-80" /><span>Guardar Todo</span></>
          )}
        </button>
      </div>
    </form>
  );
}
