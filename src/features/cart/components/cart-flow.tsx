"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import type { FormEvent } from "react";

import { CartLineEditor } from "./cart-line";
import { useCart } from "./cart-provider";
import { CartRecovery } from "./cart-recovery";
import { CartReview } from "./cart-review";
import { CheckoutFields } from "./checkout-fields";
import { WhatsAppContinuation } from "./whatsapp-continuation";
import { provisionalSubtotal } from "../services/draft";
import type { CartPageProps } from "../types/cart";
import { Button } from "@/components/ui/button";
import { buttonClasses } from "@/components/ui/button-classes";
import { FormFeedback } from "@/components/ui/form-feedback";
import { SubmitButton } from "@/components/ui/submit-button";
import { formatPen } from "@/lib/money/utils";

export function CartFlow({ catalog, step }: CartPageProps) {
  const cart = useCart();
  const router = useRouter();
  const [confirmNew, setConfirmNew] = useState(false);
  const unavailable = !cart.ready || cart.blocked || cart.expired || cart.external;
  async function prepare(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (await cart.validate()) router.push("/pedido/continuar");
  }
  return <main id="contenido" tabIndex={-1} className="mx-auto max-w-content space-y-4 px-4 py-5 focus:outline-none md:px-6 md:py-6 lg:px-8">
    <h1 className="font-brand text-brand-mobile font-bold">{step === "cart" ? "Revisa tu pedido" : "Continúa por WhatsApp"}</h1>
    <nav aria-label="Pasos del pedido"><ol className="flex flex-wrap items-center gap-x-3 gap-y-2 text-sm">
      <li>{step === "cart" ? <span aria-current="step" className="rounded-field bg-brand-action px-3 py-2 font-semibold text-brand-surface">1. Tus platos</span> :
        <Link href="/pedido" className="inline-flex min-h-12 items-center font-semibold text-brand-action underline">1. Tus platos</Link>}</li>
      <li aria-hidden="true">→</li>
      <li>{step === "continue" ? <span aria-current="step" className="rounded-field bg-brand-action px-3 py-2 font-semibold text-brand-surface">2. WhatsApp</span> :
        <span className="text-brand-muted">2. WhatsApp</span>}</li>
    </ol></nav>
    <CartRecovery />
    <FormFeedback error={step === "continue" && cart.error ? { ...cart.error, fieldErrors: undefined } : cart.error} />
    {!catalog.configuration.orderingEnabled && <p role="status">Los pedidos por WhatsApp están pausados. Tu borrador se conserva.</p>}
    {cart.ready && !cart.draft.lines.length && <div className="space-y-4 rounded-card border border-brand-border bg-brand-surface p-8"><p>Tu pedido está vacío. Elige productos en la carta para comenzar.</p><Link href="/#carta" className={buttonClasses("primary")}>Elegir en la carta</Link></div>}
    {!unavailable && cart.draft.lines.length > 0 && <>
      {step === "cart" ? <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_360px] lg:gap-6">
        <div className="min-w-0 space-y-3">
          <div className="divide-y divide-brand-border rounded-card border border-brand-border bg-brand-surface">
            {cart.draft.lines.map((line) => <CartLineEditor key={line.lineId + "-" + line.observedItemRevision} line={line} item={catalog.items.find((item) => item.id === line.itemId)} />)}
          </div>
          <CartReview />
        </div>
        <form method="post" onSubmit={prepare} noValidate className="space-y-3 rounded-card border border-brand-border bg-brand-surface p-4 lg:sticky lg:top-6">
          <h2 className="text-product font-semibold">Resumen del pedido</h2>
          <div className="flex flex-wrap items-center justify-between gap-2"><span>Subtotal de productos</span><strong className="text-xl tabular-nums text-brand-action">{formatPen(provisionalSubtotal(cart.draft.lines))}</strong></div>
          <details className="border-y border-brand-border"><summary className="min-h-12 cursor-pointer rounded-field py-3 text-sm font-semibold text-brand-action focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-action">Añadir indicaciones generales (opcional)</summary><div className="pb-3"><CheckoutFields /></div></details>
          <SubmitButton pending={cart.validating} label="Preparar mensaje de WhatsApp" pendingLabel="Revisando pedido…" disabled={!catalog.configuration.orderingEnabled} />
          <p className="text-sm text-brand-muted">El local confirma el pedido y coordina el costo de envío por WhatsApp.</p>
        </form>
      </div> : <div className="mx-auto max-w-3xl space-y-6"><WhatsAppContinuation /><CartReview /></div>}
      <div className="flex flex-wrap items-start gap-4"><Link href="/#carta" className="inline-flex min-h-12 items-center text-brand-action underline">Seguir eligiendo en la carta</Link>
      {confirmNew ? <section className="space-y-3 rounded-card border border-brand-control-border p-4"><p>¿Descartar todos los productos e indicaciones de este pedido?</p><div className="flex flex-wrap gap-3"><Button onClick={() => { cart.dispatch({ type: "clearDraft" }); setConfirmNew(false); router.push("/pedido"); }}>Sí, empezar otro pedido</Button><Button variant="secondary" onClick={() => setConfirmNew(false)}>Conservar mi pedido</Button></div></section> : <Button variant="secondary" onClick={() => setConfirmNew(true)}>Empezar un nuevo pedido</Button>}
      </div>
    </>}
  </main>;
}
