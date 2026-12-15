import type { DashboardMetricsProps } from "../types/management";
import { Button } from "@/components/ui/button";

export function DashboardMetrics({ metrics }: DashboardMetricsProps) {
  return <dl className="grid grid-cols-2 gap-3 xl:grid-cols-3">
    {metrics.map(({ label, value, action }) => <div key={label} className="flex min-w-0 flex-col rounded-card border border-brand-border bg-brand-surface p-3 md:p-4">
      <dt className="grow text-sm leading-6 text-brand-muted">{label}</dt>
      <dd className="mt-2 space-y-2"><span className="block text-3xl font-bold tabular-nums text-brand-action">{value}</span>
        {action && <Button variant="secondary" className="w-full wrap-anywhere px-2 text-sm" aria-label={action.pending ? "Consultando…" : action.label} onClick={action.run} aria-busy={action.pending} disabled={action.disabled}>{action.pending ? "Consultando…" : "Ver clientes"}</Button>}
      </dd>
    </div>)}
  </dl>;
}
