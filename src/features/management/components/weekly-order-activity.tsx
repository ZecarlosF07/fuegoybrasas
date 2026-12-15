import Link from "next/link";

import type { WeeklyOrderActivityProps } from "../types/management";

const dateFormat = new Intl.DateTimeFormat("es-PE", { day: "numeric", month: "short", timeZone: "UTC" });
const unitsFormat = new Intl.NumberFormat("es-PE");

export function WeeklyOrderActivity({ activity, openIncidents }: WeeklyOrderActivityProps) {
  return <section aria-labelledby="actividad-pedidos" className="space-y-4 rounded-card border border-brand-border bg-brand-surface p-4 md:p-6">
    <div>
      <h2 id="actividad-pedidos" className="text-xl font-bold">Actividad de pedidos en la web</h2>
      {activity && <p className="mt-1 text-sm text-brand-muted">
        Últimos 7 días · {dateFormat.formatRange(new Date(activity.from), new Date(activity.until))} · hora de Perú
      </p>}
    </div>
    <div className="grid grid-cols-2 gap-2">
      {activity && <div className="rounded-field bg-brand-subtle p-3">
        <p className="text-sm text-brand-muted">Intentos de abrir WhatsApp</p>
        <p className="text-2xl font-bold tabular-nums text-brand-action">{unitsFormat.format(activity.whatsappAttempts)}</p>
        <p className="text-sm text-brand-muted">La venta se confirma por separado en el chat.</p>
      </div>}
      <div className="rounded-field bg-brand-subtle p-3">
        <p className="text-sm text-brand-muted">Incidencias por resolver · actuales</p>
        <p className="text-2xl font-bold tabular-nums text-brand-action">{openIncidents === null ? "Sin datos disponibles" : unitsFormat.format(openIncidents)}</p>
        <Link href="/administracion/incidencias" className="inline-flex min-h-12 items-center font-semibold text-brand-action underline">Revisar incidencias</Link>
      </div>
    </div>
    {!activity ? <p role="status" className="text-sm text-brand-muted">La actividad de pedidos no está disponible de momento. Actualiza la página para volver a consultar.</p>
      : <details className="space-y-2">
        <summary className="min-h-12 cursor-pointer py-3 font-semibold">Platos más agregados al carrito</summary>
        <p className="text-sm text-brand-muted">Hasta cinco platos. Se cuentan las unidades iniciales, sin ajustes posteriores del carrito. Las cifras pueden quedar incompletas si falla la conexión.</p>
        {activity.topItems.length === 0
          ? <p className="text-sm text-brand-muted">Aún no hay platos registrados en este periodo.</p>
          : <ol className="divide-y divide-brand-border">{activity.topItems.map((item) => (
            <li key={item.id} className="flex items-center justify-between gap-3 py-2">
              <div><p className="font-medium">{item.name}</p>{item.portion && <p className="text-sm text-brand-muted">{item.portion}</p>}</div>
              <span className="shrink-0 text-sm tabular-nums">{unitsFormat.format(item.units)} {item.units === 1 ? "unidad" : "unidades"}</span>
            </li>
          ))}</ol>}
      </details>}
  </section>;
}
