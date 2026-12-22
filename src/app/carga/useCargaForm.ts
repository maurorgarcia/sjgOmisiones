"use client";

import { useState, useCallback } from "react";
import { toast } from "sonner";
import { supabase } from "@/lib/supabase";
import { fechaDeTrabajo, recordarFecha } from "@/lib/fecha";
import { contratoDe } from "@/lib/contrato";
import { useSeleccionEmpleados } from "@/components/useSeleccionEmpleados";
import type { HourMods, FormErrors } from "@/types";

export type OTEntry = {
  id: string;
  motivo: string;
  ot: string;
  horarioDesde: string;
  horarioHasta: string;
  horasNormales: string;
  horas50: string;
  horas100: string;
  hsNormalesMods: HourMods;
  hs50Mods: HourMods;
  hs100Mods: HourMods;
};

const DIAS = ["DOMINGO", "LUNES", "MARTES", "MIERCOLES", "JUEVES", "VIERNES", "SABADO"];
const DEFAULT_MODS: HourMods = { insa: false, polu: false, noct: false };

const createEmptyOT = (): OTEntry => ({
  id: Math.random().toString(36).substr(2, 9),
  motivo: "",
  ot: "",
  horarioDesde: "",
  horarioHasta: "",
  horasNormales: "",
  horas50: "",
  horas100: "",
  hsNormalesMods: { ...DEFAULT_MODS },
  hs50Mods: { ...DEFAULT_MODS },
  hs100Mods: { ...DEFAULT_MODS },
});

// ─── Hook ─────────────────────────────────────────────────────────────────────

export function useCargaForm() {
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<FormErrors>({});

  const [fecha, setFechaRaw] = useState(fechaDeTrabajo);
  const [contrato, setContrato] = useState("");
  const [sector, setSector] = useState("");
  const [notas, setNotas] = useState("");

  const sel = useSeleccionEmpleados(contrato, setContrato, () =>
    setErrors((prev) => ({ ...prev, empleado: "", legajo: "" })),
  );

  // Varias OT en un mismo registro
  const [ots, setOts] = useState<OTEntry[]>([createEmptyOT()]);
  const [activeOTIndex, setActiveOTIndex] = useState(0);

  const setFecha = useCallback((val: string) => {
    setFechaRaw(val);
    recordarFecha(val);
  }, []);

  // ─── OT Management ────────────────────────────────────────────────────────

  // ✅ FIX: addOT usaba ots.length en el closure (stale). Ahora usa el setter
  // funcional para leer el estado más reciente y calcular el índice correcto.
  const addOT = useCallback(() => {
    const newOT = createEmptyOT();
    setOts((prev) => {
      setActiveOTIndex(prev.length); // siempre el índice correcto
      return [...prev, newOT];
    });
  }, []);

  const removeOT = useCallback((id: string) => {
    setOts((prev) => {
      if (prev.length <= 1) return prev;
      const indexToRemove = prev.findIndex((o) => o.id === id);
      const next = prev.filter((o) => o.id !== id);
      setActiveOTIndex((currentIdx) => {
        if (currentIdx >= indexToRemove && currentIdx > 0) return currentIdx - 1;
        return currentIdx;
      });
      return next;
    });
  }, []);

  const updateOT = useCallback((id: string, updates: Partial<OTEntry>) => {
    setOts((prev) => prev.map((o) => (o.id === id ? { ...o, ...updates } : o)));
  }, []);

  // ─── Validation ───────────────────────────────────────────────────────────
  const validate = (): boolean => {
    const newErrors: FormErrors = {};

    if (sel.aGuardar.length === 0) {
      newErrors.empleado = "Seleccionar o agregar un empleado.";
      if (sel.searchQuery.trim()) newErrors.legajo = "Legajo requerido para ingreso manual.";
    }

    if (!contrato) newErrors.contrato = "Seleccionar contrato.";
    if (!sector.trim()) newErrors.sector = "Requerido.";

    ots.forEach((otEntry, idx) => {
      if (!otEntry.motivo) newErrors[`motivo_${idx}`] = "Req.";
      if (otEntry.motivo && otEntry.motivo !== "OT Inexistente") {
        if (!otEntry.ot.trim()) {
          newErrors[`ot_${idx}`] = "Número de OT req.";
        } else if (!/^\d{8,12}$/.test(otEntry.ot.trim())) {
          newErrors[`ot_${idx}`] = "8-12 dígitos.";
        }
      }
      if (!otEntry.horarioDesde) newErrors[`horarioDesde_${idx}`] = "Hora inicio req.";
      if (!otEntry.horarioHasta) newErrors[`horarioHasta_${idx}`] = "Hora fin req.";
    });

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const resetForm = () => {
    sel.limpiar();
    setSector("");
    setNotas("");
    setOts([createEmptyOT()]);
    setActiveOTIndex(0);
    setErrors({});
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!validate()) {
      toast.error("Revise los campos marcados.");
      return;
    }

    setLoading(true);
    const [year, month, day] = fecha.split("-").map(Number);
    const dia = DIAS[new Date(year, month - 1, day).getDay()];

    const records = sel.aGuardar.flatMap((emp) =>
      ots.map((otEntry, idx) => ({
          fecha: `${fecha}T12:00:00.000Z`,
          legajo: emp.legajo,
          nombre_apellido: emp.nombre_apellido,
          motivo_error: otEntry.motivo,
          ot: otEntry.ot.trim() || null,
          sector: sector.trim(),
          horario: `${otEntry.horarioDesde} a ${otEntry.horarioHasta}`,
          notas: ots.length > 1 ? `[OT ${idx + 1}/${ots.length}] ${notas.trim()}` : (notas.trim() || null),
          contrato: contratoDe(emp, contrato),
          dia_semana: dia,
          horas_normales: otEntry.horasNormales ? parseFloat(otEntry.horasNormales) : null,
          hs_normales_insa: otEntry.hsNormalesMods.insa,
          hs_normales_polu: otEntry.hsNormalesMods.polu,
          hs_normales_noct: otEntry.hsNormalesMods.noct,
          horas_50: otEntry.horas50 ? parseFloat(otEntry.horas50) : null,
          hs_50_insa: otEntry.hs50Mods.insa,
          hs_50_polu: otEntry.hs50Mods.polu,
          hs_50_noct: otEntry.hs50Mods.noct,
          horas_100: otEntry.horas100 ? parseFloat(otEntry.horas100) : null,
          hs_100_insa: otEntry.hs100Mods.insa,
          hs_100_polu: otEntry.hs100Mods.polu,
          hs_100_noct: otEntry.hs100Mods.noct,
      })),
    );

    const { error } = await supabase.from("error_carga").insert(records);
    if (error) {
      toast.error("Error al guardar.");
      console.error(error);
    } else {
      toast.success(`✅ ${records.length} registros guardados.`);
      resetForm();
    }
    setLoading(false);
  };

  return {
    sel,
    loading,
    errors,
    setErrors,
    fecha,
    setFecha,
    contrato,
    setContrato,
    sector,
    setSector,
    notas,
    setNotas,
    ots,
    activeOTIndex,
    setActiveOTIndex,
    addOT,
    removeOT,
    updateOT,
    handleSubmit,
  };
}
