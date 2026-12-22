"use client";

import { useState, useCallback } from "react";

export type Criterio = { key: string; direction: "asc" | "desc" };

// Sin nada elegido se ordena así, y esto mismo desempata lo que elija el usuario
const BASE: Criterio[] = [
  { key: "nombre_apellido", direction: "asc" },
  { key: "fecha", direction: "desc" },
];

export function aplicarOrden<Q extends { order(columna: string, opciones: { ascending: boolean }): Q }>(consulta: Q, orden: Criterio[]): Q {
  const desempates = BASE.filter((b) => !orden.some((c) => c.key === b.key));
  return [...orden, ...desempates].reduce((q, c) => q.order(c.key, { ascending: c.direction === "asc" }), consulta);
}

// Orden por varias columnas: cada clic pasa de ascendente a descendente y a sin ordenar
export function useOrden() {
  const [orden, setOrden] = useState<Criterio[]>([]);

  const alternar = useCallback((key: string) => {
    setOrden((prev) => {
      const actual = prev.find((c) => c.key === key);
      if (!actual) return [...prev, { key, direction: "asc" }];
      if (actual.direction === "asc") return prev.map((c) => (c.key === key ? { key, direction: "desc" } : c));
      return prev.filter((c) => c.key !== key);
    });
  }, []);

  const quitarOrden = useCallback(() => setOrden([]), []);

  return { orden, alternar, quitarOrden };
}
