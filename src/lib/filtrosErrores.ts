import { patronOr } from "@/lib/consultas";

export type FiltrosErrores = {
  filtro: string;
  motivo?: string;
  sector?: string | null;
  desde?: string | null;
  hasta?: string | null;
  busqueda?: string | null;
};

type Consulta<Q> = {
  eq(columna: string, valor: unknown): Q;
  gte(columna: string, valor: string): Q;
  lte(columna: string, valor: string): Q;
  ilike(columna: string, patron: string): Q;
  or(filtros: string): Q;
};

// Los mismos filtros para la lista en pantalla, el Excel y el correo
export function filtrarErrores<Q extends Consulta<Q>>(consulta: Q, f: FiltrosErrores): Q {
  let q = consulta;
  if (f.desde) {
    q = q.gte("fecha", `${f.desde}T00:00:00.000Z`).lte("fecha", `${f.hasta || f.desde}T23:59:59.999Z`);
  }
  if (f.filtro === "pendientes") q = q.eq("resuelto", false);
  if (f.filtro === "resueltos") q = q.eq("resuelto", true);
  if (f.motivo && f.motivo !== "todos") q = q.eq("motivo_error", f.motivo);
  if (f.sector?.trim()) q = q.ilike("sector", `%${f.sector.trim()}%`);
  if (f.busqueda?.trim()) {
    const patron = patronOr(f.busqueda.trim());
    q = q.or(`nombre_apellido.ilike.${patron},legajo.ilike.${patron},ot.ilike.${patron}`);
  }
  return q;
}
