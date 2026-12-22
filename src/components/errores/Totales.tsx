import { ErrorCarga } from "@/types";

export function Totales({ registros }: { registros: ErrorCarga[] }) {
  const total = registros.length;
  const pendientes = registros.filter((e) => !e.resuelto).length;
  const resueltos = total - pendientes;
  const pct = total > 0 ? Math.round((resueltos / total) * 100) : 0;

  const tarjetas = [
    { titulo: "Total", valor: total, color: "text-muted" },
    { titulo: "Pendientes", valor: pendientes, color: "text-accent-gold" },
    { titulo: "Resueltos", valor: resueltos, color: "text-emerald-600 dark:text-emerald-400" },
    { titulo: "Resolución", valor: `${pct}%`, color: "text-muted" },
  ];

  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
      {tarjetas.map(({ titulo, valor, color }) => (
        <div key={titulo} className="bg-card border border-border rounded-xl p-4">
          <p className={`text-[11px] font-medium uppercase tracking-wide mb-1 ${color}`}>{titulo}</p>
          <p className="text-2xl font-semibold text-foreground">{valor}</p>
        </div>
      ))}
    </div>
  );
}
