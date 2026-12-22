import { toast } from "sonner";

// Abre (o trae al frente) una ventana flotante. Avisa si el navegador la bloquea.
export function abrirVentana(url: string, nombre: string) {
  const ventana = window.open(url, nombre, "width=450,height=800");
  if (ventana) ventana.focus();
  else toast.error("El navegador bloqueó la ventana. Permití las ventanas emergentes para este sitio.");
}
