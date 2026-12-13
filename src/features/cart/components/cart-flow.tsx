"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { FocusEvent, FormEvent } from "react";

import { CartLineEditor } from "./cart-line";
import { useCart } from "./cart-provider";
import { CartRecovery } from "./cart-recovery";
import { CartReview } from "./cart-review";
import { CheckoutFields } from "./checkout-fields";
import { CopyOrder } from "./copy-order";
import { PaymentPreference } from "./payment-preference";
import { sendOrderActivity } from "../services/activity";
import { provisionalSubtotal } from "../services/draft";
import { prepareMessage } from "../services/message";
import type { CartPageProps, LongOrder } from "../types/cart";
import { buttonClasses } from "@/components/ui/button-classes";
import { FormFeedback } from "@/components/ui/form-feedback";
import { SubmitButton } from "@/components/ui/submit-button";
import { useBusinessHours } from "@/features/catalog/hooks/use-business-hours";
import { formatPen } from "@/lib/money/utils";

export function CartFlow({ catalog }: CartPageProps) {
  const cart = useCart();
  const [longOrder, setLongOrder] = useState<LongOrder | null>(null);
  const action = useRef<HTMLDivElement>(null);
  const feedback = useRef<HTMLDivElement>(null);
  const longMessage = useRef<HTMLDivElement>(null);
  const unavailable = !cart.ready || cart.blocked || cart.external;
  const fallback = longOrder?.revision === cart.draft.revision ? longOrder : null;
  const subtotal = formatPen(provisionalSubtotal(cart.draft.lines));
  const { status, opening } = useBusinessHours(catalog);
  const closed = status === "closed";
  const paused = !catalog.configuration.orderingEnabled;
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
    if (unavailable || cart.validating || paused || closed) return;
    setLongOrder(null);
    const order = await cart.validate();
    if (!order) return;
    try {
      const message = prepareMessage(order.cart, order.draft);
      if (message.long) {
        setLongOrder({ message, revision: order.draft.revision, deadline: order.deadline });
        return;
      }
      sendOrderActivity({ event: "whatsapp_attempt" });
      window.location.assign(message.url);
    } catch (cause) {
      cart.setError({ code: "VALIDATION_ERROR", message: cause instanceof Error ? cause.message : "No pudimos abrir el chat. Intenta de nuevo." });
    }
  }
  const hasItems = !unavailable && cart.draft.lines.length > 0;
  return <main id="contenido" tabIndex={-1} onFocusCapture={revealFocusedControl} className={`mx-auto max-w-content space-y-4 px-4 py-5 focus:outline-none md:px-6 md:py-6 lg:px-8 ${hasItems ? "max-lg:pb-[calc(11rem+env(safe-area-inset-bottom))]" : ""}`}>
    <h1 className="font-brand text-brand-mobile font-bold">Tu pedido</h1>
    <CartRecovery />
    {cart.error && <div ref={feedback} tabIndex={-1}><FormFeedback error={cart.error} /></div>}
    {!catalog.configuration.orderingEnabled && <p role="status">Los pedidos por WhatsApp están pausados. Tu borrador se conserva.</p>}
    {catalog.configuration.orderingEnabled && closed && <p role="status" className="rounded-field bg-brand-subtle p-3 text-sm">El local está fuera del horario de atención. Puedes seguir armando tu pedido para más tarde.</p>}
    {!unavailable && !cart.draft.lines.length && <div className="space-y-4 rounded-card border border-brand-border bg-brand-surface p-8"><p>Tu pedido está vacío. Elige productos en la carta para comenzar.</p><Link href="/#carta" className={buttonClasses("primary")}>Elegir en la carta</Link></div>}
    {hasItems && (
      <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_360px] lg:gap-6">
        <div className="min-w-0 space-y-3">
          <CartReview />
          <div id="platos-del-pedido" tabIndex={-1} className="divide-y divide-brand-border rounded-card border border-brand-border bg-brand-surface">
            {cart.draft.lines.map((line) => <CartLineEditor key={line.lineId + "-" + line.observedItemRevision} line={line} item={catalog.items.find((item) => item.id === line.itemId)} />)}
          </div>
        </div>
        <form aria-label="Enviar el pedido" method="post" onSubmit={submitOrder} noValidate className="space-y-2 rounded-card border border-brand-border bg-brand-surface p-3 sm:p-4 lg:sticky lg:top-6">
          <PaymentPreference />
          <div className="border-t border-brand-border py-3"><CheckoutFields /></div>
          <div className="hidden flex-wrap items-center justify-between gap-2 border-t border-brand-border py-3 lg:flex"><span>Subtotal de productos</span><strong key={subtotal} className="origin-right text-xl tabular-nums text-brand-action motion-safe:animate-value-change">{subtotal}</strong></div>
          <div ref={action} data-order-action className="max-lg:fixed max-lg:inset-x-0 max-lg:bottom-0 max-lg:z-20 max-lg:grid max-lg:grid-cols-[minmax(0,1fr)_minmax(0,1.5fr)] max-lg:items-center max-lg:gap-x-3 max-lg:gap-y-1 max-lg:border-t max-lg:border-brand-border max-lg:bg-brand-surface max-lg:px-4 max-lg:pt-3 max-lg:pb-[max(0.75rem,env(safe-area-inset-bottom))] max-lg:shadow-sm">
            <p className="text-sm lg:hidden">Subtotal de productos <strong key={subtotal} className="block origin-left text-lg tabular-nums text-brand-action motion-safe:animate-value-change">{subtotal}</strong></p>
            <SubmitButton pending={cart.validating} label={paused ? "Pedidos pausados" : closed ? "Local cerrado" : "Continuar por WhatsApp"} pendingLabel="Revisando pedido…" disabled={paused || closed} />
            <p className="col-span-full text-sm text-brand-muted lg:mt-2">{paused ? "Conservamos tu pedido." : closed ? opening ?? "Consulta el horario del local." : "El envío se coordina y cotiza en el chat."}</p>
          </div>
          <p className="text-sm text-brand-muted">Envía el mensaje en el chat para coordinar la entrega y el pago.</p>
          {fallback && !closed && !paused && <div ref={longMessage} tabIndex={-1} className="space-y-2 rounded-field border border-brand-border p-3">
            <p role="status">Por el tamaño del pedido, copia el texto y pégalo en el chat.</p>
            <label htmlFor="pedido-largo" className="block font-semibold">Texto del pedido</label>
            <textarea id="pedido-largo" value={fallback.message.message} readOnly rows={5} className="w-full rounded-field border border-brand-control-border p-2" />
            <CopyOrder {...fallback} />
            <a href={fallback.message.url} className={buttonClasses("secondary")} onClick={(event) => {
              if (performance.now() < fallback.deadline) {
                sendOrderActivity({ event: "whatsapp_attempt" });
                return;
              }
              event.preventDefault();
              setLongOrder(null);
              cart.setError({ code: "CATALOG_CHANGED", message: "La revisión expiró. Pulsa Continuar por WhatsApp para actualizar el pedido." });
            }}>Abrir el chat</a>
          </div>}
        </form>
      </div>
    )}
  </main>;
}
