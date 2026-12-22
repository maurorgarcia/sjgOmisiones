// Fecha de hoy (YYYY-MM-DD) según el huso horario del navegador, no UTC.
export function hoyLocal() {
  const d = new Date();
  return new Date(d.getTime() - d.getTimezoneOffset() * 60 * 1000).toISOString().split("T")[0];
}
