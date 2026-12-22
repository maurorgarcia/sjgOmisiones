// Supabase devuelve como máximo 1000 filas por consulta: esto pide todas las páginas.
// La consulta debe tener un orden estable (terminar en .order("id")).
export async function traerTodo<T, E>(
  consulta: () => { range: (from: number, to: number) => PromiseLike<{ data: T[] | null; error: E | null }> }
): Promise<{ data: T[]; error: E | null }> {
  const filas: T[] = [];
  for (;;) {
    const { data, error } = await consulta().range(filas.length, filas.length + 999);
    if (error) return { data: [], error };
    if (!data || data.length === 0) return { data: filas, error: null };
    filas.push(...data);
  }
}

// Patrón "contiene" para usar dentro de .or(): entre comillas, para que las comas
// y paréntesis de la búsqueda no rompan el filtro.
export function patronOr(texto: string) {
  return `"%${texto.replace(/\\/g, "\\\\").replace(/"/g, '\\"')}%"`;
}

// Igual que traerTodo, pero pide las páginas a la vez. La consulta debe crearse de cero en
// cada llamada, pedir count: "exact" y terminar con .order("id").
export async function traerEnParalelo<T>(
  consulta: () => { range(desde: number, hasta: number): PromiseLike<{ data: unknown; error: unknown; count: number | null }> },
): Promise<{ data: T[]; error: unknown }> {
  const primera = await consulta().range(0, 999);
  const filas = (primera.data ?? []) as T[];
  if (primera.error || !filas.length) return { data: filas, error: primera.error };

  const tanda = filas.length;
  const restantes = Math.ceil((primera.count ?? tanda) / tanda) - 1;
  const paginas = await Promise.all(
    Array.from({ length: restantes }, (_, i) => consulta().range((i + 1) * tanda, (i + 2) * tanda - 1)),
  );
  for (const p of paginas) {
    if (p.error) return { data: [], error: p.error };
    filas.push(...((p.data ?? []) as T[]));
  }
  return { data: filas, error: null };
}
