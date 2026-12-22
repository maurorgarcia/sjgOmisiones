import { useState, useCallback } from "react";

/** Nombres marcados en verde para seguir el progreso, compartidos entre pantallas. */
export function useNombresMarcados() {
  const [checkedNames, setCheckedNames] = useState<Set<string>>(() => {
    if (typeof window === "undefined") return new Set();
    const saved = sessionStorage.getItem("sjg_checked_names");
    return saved ? new Set(JSON.parse(saved)) : new Set();
  });

  const toggleNameHighlight = useCallback((name: string) => {
    setCheckedNames((prev) => {
      const next = new Set(prev);
      if (next.has(name)) next.delete(name);
      else next.add(name);
      sessionStorage.setItem("sjg_checked_names", JSON.stringify(Array.from(next)));
      return next;
    });
  }, []);

  return { checkedNames, toggleNameHighlight };
}
