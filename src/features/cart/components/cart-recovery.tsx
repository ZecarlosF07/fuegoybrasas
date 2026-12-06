"use client";

import { useCart } from "./cart-provider";
import { Button } from "@/components/ui/button";

export function CartRecovery() {
  const cart = useCart();
  if (!cart.ready) return <p role="status">Recuperando tu borrador…</p>;
  if (!cart.blocked && !cart.external) {
    return cart.warning ? <p role="status" className="rounded-field bg-brand-subtle px-3 py-2 text-sm text-brand-muted">{cart.warning}</p> : null;
  }
  return <section aria-label="Recuperación del borrador" className="space-y-3 rounded-card border border-brand-control-border bg-brand-surface p-4">
    <p role="status">{cart.warning}</p>
    {cart.external && <Button variant="secondary" onClick={cart.loadExternal}>Cargar versión de la otra pestaña</Button>}
    <Button onClick={cart.discardRecovery}>Descartar borrador y empezar otro</Button>
  </section>;
}
