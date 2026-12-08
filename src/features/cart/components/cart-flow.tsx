"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { FocusEvent, FormEvent } from "react";

import { CartLineEditor } from "./cart-line";
import { useCart } from "./cart-provider";
import { CartRecovery } from "./cart-recovery";
import { CartReview } from "./cart-review";
import { CheckoutFields } from "./checkout-fields";
import { PaymentPreference } from "./payment-preference";
import { provisionalSubtotal } from "../services/draft";
import { prepareMessage } from "../services/message";
import type { CartPageProps, LongOrder } from "../types/cart";
import { Button } from "@/components/ui/button";
import { buttonClasses } from "@/components/ui/button-classes";
import { FormFeedback } from "@/components/ui/form-feedback";
import { SubmitButton } from "@/components/ui/submit-button";
import { businessStatus } from "@/features/catalog/services/business-status";
import { formatPen } from "@/lib/money/utils";

export function CartFlow({ catalog }: CartPageProps) {
  const cart = useCart();
  const [confirmNew, setConfirmNew] = useState(false);
  const [longOrder, setLongOrder] = useState<LongOrder | null>(null);
  const action = useRef<HTMLDivElement>(null);
  const feedback = useRef<HTMLDivElement>(null);
  const longMessage = useRef<HTMLDivElement>(null);
  const unavailable = !cart.ready || cart.blocked || cart.external;
  const fallback = longOrder?.revision === cart.draft.revision ? longOrder : null;
  const subtotal = formatPen(provisionalSubtotal(cart.draft.lines));
  const closed = businessStatus(catalog.configuration, catalog.serverNow) === "closed";
  useEffect(() => { if (cart.error) feedback.current?.focus(); }, [cart.error]);
  useEffect(() => { if (fallback) longMessage.current?.focus(); }, [fallback]);

  function revealFocusedControl(event: FocusEvent<HTMLElement>) {
    const bar = action.current;
    if (!bar || getComputedStyle(bar).position !== "fixed" || bar.contains(event.target)) return;
    if (event.target.tabIndex !== -1 && !event.target.matches(":focus-visible")) return;
    if (event.target.getBoundingClientRect().bottom > bar.getBoundingClientRect().top) {
      event.target.scrollIntoView({ block: "center" });
    }
  }
  async function submitOrder(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (unavailable || cart.validating || !catalog.configuration.orderingEnabled) return;
    setLongOrder(null);
    const order = await cart.validate();
    if (!order) return;
    try {
      const message = prepareMessage(order.cart, order.draft);
      if (message.long) {
        setLongOrder({ message, revision: order.draft.revision, deadline: order.deadline });
        return;
      }
      window.location.assign(message.url);
    } catch (cause) {
      cart.setError({ code: "VALIDATION_ERROR", message: cause instanceof Error ? cause.message : "No pudimos abrir el chat. Intenta de nuevo." });
    }
  }
  const hasItems = !unavailable && cart.draft.lines.length > 0;
  return <main id="contenido" tabIndex={-1} onFocusCapture={revealFocusedControl} className={`mx-auto max-w-content space-y-4 px-4 py-5 focus:outline-none md:px-6 md:py-6 lg:px-8 ${hasItems ? "max-lg:pb-[calc(8rem+env(safe-area-inset-bottom))]" : ""}`}>
    <h1 className="font-brand text-brand-mobile font-bold">Revisa tu pedido</h1>
    <CartRecovery />
    {cart.error && <div ref={feedback} tabIndex={-1}><FormFeedback error={cart.error} /></div>}
    {!catalog.configuration.orderingEnabled && <p role="status">Los pedidos por WhatsApp están pausados. Tu borrador se conserva.</p>}
    {catalog.configuration.orderingEnabled && closed && <p role="status" className="rounded-field bg-brand-subtle p-3 text-sm">El local está fuera del horario de atención. Puedes seguir armando tu pedido para más tarde.</p>}
    {!unavailable && !cart.draft.lines.length && <div className="space-y-4 rounded-card border border-brand-border bg-brand-surface p-8"><p>Tu pedido está vacío. Elige productos en la carta para comenzar.</p><Link href="/#carta" className={buttonClasses("primary")}>Elegir en la carta</Link></div>}
    {hasItems && <>
      <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_360px] lg:gap-6">
        <div className="min-w-0 space-y-3">
          <CartReview />
          <div id="platos-del-pedido" tabIndex={-1} className="divide-y divide-brand-border rounded-card border border-brand-border bg-brand-surface">
            {cart.draft.lines.map((line) => <CartLineEditor key={line.lineId + "-" + line.observedItemRevision} line={line} item={catalog.items.find((item) => item.id === line.itemId)} />)}
          </div>
        </div>
        <form method="post" onSubmit={submitOrder} noValidate className="space-y-3 rounded-card border border-brand-border bg-brand-surface p-4 lg:sticky lg:top-6">
          <h2 className="text-product font-semibold">Resumen del pedido</h2>
          <div className="hidden flex-wrap items-center justify-between gap-2 lg:flex"><span>Subtotal de productos</span><strong key={subtotal} className="origin-right text-xl tabular-nums text-brand-action motion-safe:animate-value-change">{subtotal}</strong></div>
          <PaymentPreference />
          <details className="border-y border-brand-border"><summary className="min-h-12 cursor-pointer rounded-field py-3 text-sm font-semibold text-brand-action focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-action">Añadir indicaciones generales (opcional)</summary><div className="pb-3 motion-safe:animate-panel-enter"><CheckoutFields /></div></details>
          <div ref={action} data-order-action className="max-lg:fixed max-lg:inset-x-0 max-lg:bottom-0 max-lg:z-20 max-lg:grid max-lg:grid-cols-[minmax(0,1fr)_minmax(0,1.5fr)] max-lg:items-center max-lg:gap-3 max-lg:border-t max-lg:border-brand-border max-lg:bg-brand-surface max-lg:px-4 max-lg:pt-3 max-lg:pb-[max(0.75rem,env(safe-area-inset-bottom))] motion-safe:max-lg:animate-panel-enter">
            <p className="text-sm lg:hidden">Subtotal <strong key={subtotal} className="block origin-left text-lg tabular-nums text-brand-action motion-safe:animate-value-change">{subtotal}</strong></p>
            <SubmitButton pending={cart.validating} label="Pedir ya" pendingLabel="Revisando pedido…" disabled={!catalog.configuration.orderingEnabled} />
          </div>
          <p className="text-sm text-brand-muted">Envía el pedido en WhatsApp para que el local lo confirme.</p>
          {fallback && <div ref={longMessage} tabIndex={-1} className="space-y-2 rounded-field border border-brand-border p-3">
            <p role="status">Por el tamaño del pedido, copia el texto y pégalo en el chat.</p>
            <label htmlFor="pedido-largo" className="block font-semibold">Texto del pedido</label>
            <textarea id="pedido-largo" value={fallback.message.message} readOnly rows={5} className="w-full rounded-field border border-brand-control-border p-2" />
            <a href={fallback.message.url} className={buttonClasses("secondary")} onClick={(event) => {
              if (performance.now() < fallback.deadline) return;
              event.preventDefault();
              setLongOrder(null);
              cart.setError({ code: "CATALOG_CHANGED", message: "La revisión expiró. Pulsa Pedir ya para actualizar el pedido." });
            }}>Abrir el chat</a>
          </div>}
        </form>
      </div>
      <div className="flex flex-wrap items-start gap-4"><Link href="/#carta" className="inline-flex min-h-12 items-center text-brand-action underline">Seguir eligiendo en la carta</Link>
      {confirmNew ? <section className="space-y-3 rounded-card border border-brand-control-border p-4"><p>¿Descartar todos los productos e indicaciones de este pedido?</p><div className="flex flex-wrap gap-3"><Button disabled={cart.validating} onClick={() => { if (cart.dispatch({ type: "clearDraft" })) setConfirmNew(false); }}>Sí, empezar otro pedido</Button><Button variant="secondary" onClick={() => setConfirmNew(false)}>Conservar mi pedido</Button></div></section> : <Button variant="secondary" onClick={() => setConfirmNew(true)}>Empezar un nuevo pedido</Button>}
      </div>
    </>}
  </main>;
}
