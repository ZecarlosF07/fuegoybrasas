"use client";

import { useCart } from "./cart-provider";
import { PAYMENT_METHOD_LABELS } from "../constants";
import { paymentPreferenceSchema } from "../validation/schemas";

const PAYMENT_ICON_PATHS = {
  yape: "M8 3h8a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Zm5 5-3 4h4l-3 4",
  plin: "M8 3h8a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Zm1 7h6m-2-2 2 2-2 2m2 2H9m2-2-2 2 2 2",
  cash: "M3 6h18v12H3zM3 10a4 4 0 0 0 4-4m10 0a4 4 0 0 0 4 4M3 14a4 4 0 0 1 4 4m10 0a4 4 0 0 1 4-4m-7-2a2 2 0 1 1-4 0 2 2 0 0 1 4 0Z",
};

export function PaymentPreference() {
  const cart = useCart();
  const selected = cart.draft.checkout.paymentPreference;
  return <fieldset aria-labelledby="payment-preference-title" disabled={cart.validating} className="min-w-0 disabled:opacity-60">
    <div className="mb-1 flex min-h-12 items-center justify-between gap-2">
      <p id="payment-preference-title" className="font-bold">Método de pago <span className="text-sm font-normal text-brand-muted">(opcional)</span></p>
      {selected && <button type="button" aria-label="Quitar método de pago" onClick={(event) => {
        event.currentTarget.closest("fieldset")?.querySelector<HTMLInputElement>("input:checked")?.focus();
        cart.dispatch({ type: "setCheckout", fields: { paymentPreference: null } });
      }} className="inline-flex min-h-12 items-center rounded-field px-1 text-sm font-semibold text-brand-action underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-action">Quitar</button>}
    </div>
    <div className="grid grid-cols-3 gap-2">
      {paymentPreferenceSchema.options.map((code) => <label key={code} className="relative min-w-0 cursor-pointer has-disabled:cursor-default">
        <input type="radio" name="payment-preference" value={code} checked={selected === code}
          onChange={() => cart.dispatch({ type: "setCheckout", fields: { paymentPreference: code } })} className="peer sr-only" />
        <span className="flex min-h-16 flex-col items-center justify-center gap-1 rounded-button border border-brand-control-border bg-brand-surface px-1 py-2 text-sm font-semibold wrap-anywhere peer-checked:border-brand-action peer-checked:bg-brand-primary/20 peer-checked:text-brand-action peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-brand-action motion-safe:transition-colors motion-safe:duration-feedback">
          <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" className="size-6"><path d={PAYMENT_ICON_PATHS[code]} /></svg>
          {PAYMENT_METHOD_LABELS[code]}
        </span>
        <svg aria-hidden="true" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="pointer-events-none absolute end-1.5 top-1.5 size-4 rounded-full bg-brand-action p-0.5 text-brand-surface opacity-0 peer-checked:opacity-100"><path d="m4 8 2.5 2.5L12 5" /></svg>
      </label>)}
    </div>
  </fieldset>;
}
