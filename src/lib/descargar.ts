import { toast } from "sonner";

type Opciones = {
  nombre: string;
  /** Usar el nombre que manda el servidor, si viene */
  nombreDelServidor?: boolean;
  sinDatos?: string;
  exito?: string;
};

export async function descargarExcel(url: string, { nombre, nombreDelServidor, sinDatos, exito }: Opciones) {
  try {
    const res = await fetch(url);
    if (!res.ok) {
      toast.error(sinDatos ?? "No hay datos o hubo un error al exportar.");
      return;
    }
    const enlace = window.URL.createObjectURL(await res.blob());
    const delServidor = res.headers.get("content-disposition")?.split("filename=")[1]?.replace(/"/g, "");
    const a = document.createElement("a");
    a.href = enlace;
    a.download = (nombreDelServidor && delServidor) || nombre;
    document.body.appendChild(a);
    a.click();
    a.remove();
    window.URL.revokeObjectURL(enlace);
    if (exito) toast.success(exito);
  } catch {
    toast.error("Ocurrió un error al descargar el archivo.");
  }
}
