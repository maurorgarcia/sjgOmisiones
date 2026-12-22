"use client";

import type { HourMods } from "@/types";
import { fieldLabel, Input } from "@/components/campos";

export type Horas = {
  horasNormales: string;
  horas50: string;
  horas100: string;
  hsNormalesMods: HourMods;
  hs50Mods: HourMods;
  hs100Mods: HourMods;
};

const FILAS = [
  { etiqueta: "Horas Normales", horas: "horasNormales", mods: "hsNormalesMods", ejemplo: "Ej: 8" },
  { etiqueta: "Horas 50%", horas: "horas50", mods: "hs50Mods", ejemplo: "Ej: 2" },
  { etiqueta: "Horas 100%", horas: "horas100", mods: "hs100Mods", ejemplo: "Ej: 4" },
] as const;

export function HorasDetalle({ valores, onChange }: { valores: Horas; onChange: (cambios: Partial<Horas>) => void }) {
  return (
    <div className="space-y-4">
      {FILAS.map(({ etiqueta, horas, mods, ejemplo }) => (
        <div key={horas}>
          <label className={fieldLabel}>{etiqueta}</label>
          <Input
            type="number"
            min="0"
            step="0.5"
            placeholder={ejemplo}
            value={valores[horas]}
            onChange={(e) => onChange({ [horas]: e.target.value })}
          />
          <div className="flex gap-3 mt-2 flex-wrap">
            {(["insa", "polu", "noct"] as const).map((clave) => (
              <label key={clave} className="inline-flex items-center gap-1.5 cursor-pointer select-none text-[11px] font-medium uppercase text-muted">
                <input
                  type="checkbox"
                  checked={valores[mods][clave]}
                  onChange={(e) => onChange({ [mods]: { ...valores[mods], [clave]: e.target.checked } })}
                  className="w-4 h-4 accent-accent-gold cursor-pointer"
                />
                {clave}
              </label>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
