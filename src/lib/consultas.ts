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
