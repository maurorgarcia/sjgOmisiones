"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Loader2, CheckCircle2 } from "lucide-react";
import { supabase } from "@/lib/supabase";
import { contratoDe } from "@/lib/contrato";
import { fechaDeTrabajo, recordarFecha } from "@/lib/fecha";
import { CONTRATOS, SECTORES_FALTANTES, MOTIVOS_FALTANTES, type FormErrors } from "@/types";
import { EmpleadoSearch } from "@/components/EmpleadoSearch";
import { useSeleccionEmpleados } from "@/components/useSeleccionEmpleados";
import { fieldLabel, FieldError, Input, Select } from "@/components/campos";

// Usado por la pantalla de carga de faltantes y por su ventana mini
export function FaltanteFormulario({ onGuardado }: { onGuardado?: () => void }) {
  const [loading, setLoading] = useState(false);
  const [fecha, setFecha] = useState(fechaDeTrabajo);
  const [contrato, setContrato] = useState("");
  const [sector, setSector] = useState("");
  const [motivo, setMotivo] = useState("");
  const [errors, setErrors] = useState<FormErrors>({});
  const sel = useSeleccionEmpleados(contrato, setContrato, () => setErrors((e) => ({ ...e, empleado: "" })));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const nuevos: FormErrors = {};
    if (!fecha) nuevos.fecha = "Requerido";
    if (!contrato) nuevos.contrato = "Requerido";
    if (sel.aGuardar.length === 0) nuevos.empleado = "Seleccioná o agregá al menos un empleado.";
    setErrors(nuevos);
    if (Object.keys(nuevos).length > 0) return;
    if (!sector.trim() && !motivo.trim()) {
      toast.error("Debe ingresar al menos un Sector o un Motivo.");
      return;
    }

    setLoading(true);
    const filas = sel.aGuardar.map((emp) => ({
      fecha: `${fecha}T12:00:00.000Z`,
      contrato: contratoDe(emp, contrato),
      nombre_apellido: emp.nombre_apellido,
      legajo: emp.legajo,
      sector: sector.trim() || null,
      motivo: motivo.trim() || null,
    }));
    const { error } = await supabase.from("faltantes").insert(filas);
    setLoading(false);
    if (error) {
      toast.error("Error al guardar: " + error.message);
      return;
    }

    toast.success(`✅ ${filas.length} registros guardados correctamente.`);
    sel.limpiar();
    setSector("");
    setMotivo("");
    onGuardado?.();
  };

  return (
    <form onSubmit={handleSubmit} className="bg-card border border-border rounded-xl p-6 grid grid-cols-1 md:grid-cols-2 gap-4 items-start" noValidate>
      <div className="md:col-span-2">
        <EmpleadoSearch sel={sel} errors={errors} />
      </div>

      <div>
        <label className={fieldLabel}>Fecha</label>
        <Input
          type="date"
          value={fecha}
          hasError={!!errors.fecha}
          onChange={(e) => { setFecha(e.target.value); recordarFecha(e.target.value); }}
        />
      </div>

      <div>
        <label className={fieldLabel}>Contrato</label>
        <Select value={contrato} onChange={(e) => setContrato(e.target.value)} hasError={!!errors.contrato}>
          <option value="">Seleccionar...</option>
          {CONTRATOS.map((c) => <option key={c} value={c}>{c}</option>)}
        </Select>
        <FieldError msg={errors.contrato} />
      </div>

      <div>
        <label className={fieldLabel}>Sector</label>
        <Input type="text" value={sector} onChange={(e) => setSector(e.target.value)} placeholder="Ej: Pañol/Logistica" list="sectores-faltantes" />
        <datalist id="sectores-faltantes">
          {SECTORES_FALTANTES.map((s) => <option key={s} value={s} />)}
        </datalist>
      </div>

      <div>
        <label className={fieldLabel}>Motivo</label>
        <Input type="text" value={motivo} onChange={(e) => setMotivo(e.target.value)} placeholder="Ej: Falta cargar" list="motivos-faltantes" />
        <datalist id="motivos-faltantes">
          {MOTIVOS_FALTANTES.map((m) => <option key={m} value={m} />)}
        </datalist>
      </div>

      <button
        type="submit"
        disabled={loading}
        className="md:col-span-2 bg-accent-gold hover:bg-accent-gold-dark text-white font-semibold py-2.5 px-6 rounded-lg transition-colors disabled:opacity-50 flex items-center justify-center gap-2 text-sm shadow-sm"
      >
        {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle2 className="w-4 h-4 opacity-80" />}
        {loading ? "Guardando..." : sel.selected.length > 1 ? `Guardar (${sel.selected.length}) Registros` : "Guardar Registro"}
      </button>
    </form>
  );
}
