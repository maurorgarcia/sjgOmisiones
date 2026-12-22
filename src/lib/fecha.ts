// Fecha de hoy (YYYY-MM-DD) según el huso horario del navegador, no UTC.
export function hoyLocal() {
  const d = new Date();
  return new Date(d.getTime() - d.getTimezoneOffset() * 60 * 1000).toISOString().split("T")[0];
}

// Fecha de trabajo: se recuerda entre pantallas mientras dure la sesión del navegador.
export function fechaDeTrabajo() {
  return (typeof window !== "undefined" && sessionStorage.getItem("sjg_working_date")) || hoyLocal();
}

export function recordarFecha(fecha: string) {
  if (fecha) sessionStorage.setItem("sjg_working_date", fecha);
}
