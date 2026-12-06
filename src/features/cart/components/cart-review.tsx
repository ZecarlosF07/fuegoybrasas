"use client";

import { useEffect, useRef } from "react";

import { useCart } from "./cart-provider";
import { Button } from "@/components/ui/button";
import { formatPen } from "@/lib/money/utils";

export function CartReview() {
  const cart = useCart();
  const result = cart.validated;
  const review = useRef<HTMLElement>(null);
  useEffect(() => {
    if (result?.status === "needs_review") review.current?.focus();
  }, [result]);
  if (!result || result.status === "ready") return null;
  return <section ref={review} tabIndex={-1} aria-label="Resultado de la revisión" className="space-y-3 rounded-card border border-brand-control-border bg-brand-surface p-4">
    <h2 className="text-product font-semibold">Revisa los cambios antes de continuar</h2>
    {result.lines.map((line) => <p key={line.lineId}>{line.quantity} × {line.name}: {formatPen(line.lineTotalCents)}</p>)}
    {result.lineIssues.length > 0 && <ul className="list-inside list-disc" role="alert">{result.lineIssues.map((issue, index) => <li key={`${issue.lineId}-${index}`}>{issue.message}</li>)}</ul>}
    <p>Subtotal de productos: <strong>{formatPen(result.totals.subtotalCents)}</strong></p>
    {result.warnings.length > 0 && <ul className="list-inside list-disc text-brand-muted">{result.warnings.map((warning) => <li key={warning}>{warning}</li>)}</ul>}
    <div className="flex flex-wrap gap-3"><Button variant="secondary" onClick={() => cart.dispatch({ type: "acceptCatalogChanges", result })} disabled={cart.validating}>Aceptar precios y versiones actuales</Button><a href="#platos-del-pedido" className="inline-flex min-h-12 items-center underline">Corregir productos y opciones</a></div>
    <p className="text-sm">Aceptar precios conserva los productos y opciones elegidos. Corrige los agotados o incompatibles antes de volver a pedir.</p>
  </section>;
}
