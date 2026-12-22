"use client";

import { useRef, useState } from "react";
import { toast } from "sonner";
import type { Empleado } from "@/types";

// Buscador y lista de empleados elegidos, común a todas las pantallas de carga
export function useSeleccionEmpleados(
  contrato: string,
  setContrato: (contrato: string) => void,
  limpiarError: () => void,
) {
  const [searchQuery, setSearchQuery] = useState("");
  const [suggestions, setSuggestions] = useState<Empleado[]>([]);
  const [selected, setSelected] = useState<Empleado[]>([]);
  const [searchLoading, setSearchLoading] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [legajoManual, setLegajoManual] = useState("");
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pedido = useRef(0);

  const cerrarBusqueda = () => {
    pedido.current++;
    if (timer.current) clearTimeout(timer.current);
    setSuggestions([]);
    setShowSuggestions(false);
    setSearchLoading(false);
  };

  const buscar = (valor: string) => {
    setSearchQuery(valor);
    limpiarError();
    cerrarBusqueda();
    if (valor.trim().length < 2) return;

    const actual = pedido.current;
    setSearchLoading(true);
    timer.current = setTimeout(async () => {
      let data: Empleado[] = [];
      try {
        const res = await fetch(`/api/empleados?q=${encodeURIComponent(valor)}`);
        if (res.ok) data = await res.json();
        else toast.error("No se pudo buscar el empleado.");
      } catch {
        toast.error("No se pudo buscar el empleado.");
      }
      // Si se siguió escribiendo, esta respuesta ya no sirve
      if (actual !== pedido.current) return;
      setSuggestions(data);
      setShowSuggestions(true);
      setSearchLoading(false);
    }, 300);
  };

  const agregar = (emp: Empleado) => {
    if (selected.some((e) => e.legajo === emp.legajo)) {
      toast.error("Este empleado ya está en la lista.");
      return;
    }
    setSelected((prev) => [...prev, emp]);
    setSearchQuery("");
    setLegajoManual("");
    cerrarBusqueda();
    limpiarError();
  };

  const seleccionar = (emp: Empleado) => {
    if (!contrato && emp.contrato) setContrato(emp.contrato);
    agregar(emp);
  };

  const manual = (): Empleado => ({
    nombre_apellido: searchQuery.trim().toUpperCase(),
    legajo: legajoManual.trim(),
    contrato: contrato || "S/C",
  });
  const hayManual = !!searchQuery.trim() && !!legajoManual.trim();

  return {
    searchQuery,
    suggestions,
    selected,
    searchLoading,
    showSuggestions,
    legajoManual,
    setLegajoManual,
    buscar,
    seleccionar,
    agregarManual: () => (hayManual ? agregar(manual()) : toast.error("Complete nombre y legajo")),
    quitar: (legajo: string) => setSelected((prev) => prev.filter((e) => e.legajo !== legajo)),
    limpiar: () => {
      setSelected([]);
      setSearchQuery("");
      setLegajoManual("");
      setContrato("");
      cerrarBusqueda();
    },
    abrir: () => suggestions.length > 0 && setShowSuggestions(true),
    cerrar: () => setShowSuggestions(false),
    // Los elegidos o, si no hay, el que se escribió a mano
    aGuardar: selected.length > 0 ? selected : hayManual ? [manual()] : [],
  };
}

export type SeleccionEmpleados = ReturnType<typeof useSeleccionEmpleados>;
