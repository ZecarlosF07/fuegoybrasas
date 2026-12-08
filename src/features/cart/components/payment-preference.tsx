"use client";

import Image from "next/image";

import { useCart } from "./cart-provider";
import { PAYMENT_METHOD_LABELS } from "../constants";
import { paymentPreferenceSchema } from "../validation/schemas";

const PAYMENT_TILE_CLASSES = {
  yape: "bg-payment-yape text-brand-surface",
  plin: "bg-payment-plin text-brand-ink",
  cash: "bg-brand-success text-brand-surface",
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
      {paymentPreferenceSchema.options.map((code) => <label key={code} className="group relative min-w-0 cursor-pointer has-disabled:cursor-default">
        <input type="radio" name="payment-preference" value={code} checked={selected === code}
          onChange={() => cart.dispatch({ type: "setCheckout", fields: { paymentPreference: code } })} className="peer absolute inset-0 z-10 m-0 size-full cursor-pointer opacity-0 disabled:cursor-default" />
        <span className={`flex min-h-24 flex-col items-center justify-center gap-1.5 rounded-button border border-brand-ink/30 px-1 py-2 text-sm font-bold wrap-anywhere peer-checked:ring-2 peer-checked:ring-brand-ink peer-focus-visible:outline-2 peer-focus-visible:outline-offset-4 peer-focus-visible:outline-brand-action motion-safe:transition-[box-shadow,scale] motion-safe:duration-feedback motion-safe:group-active:scale-[0.97] motion-safe:peer-disabled:scale-100 ${PAYMENT_TILE_CLASSES[code]}`}>
          <span className="grid size-12 shrink-0 place-items-center">
            {code === "cash" ? (
              <svg aria-hidden="true" viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="size-10">
                <path d="M5 9h22v14H5zM5 13a4 4 0 0 0 4-4m14 0a4 4 0 0 0 4 4M5 19a4 4 0 0 1 4 4m14 0a4 4 0 0 1 4-4" />
                <circle cx="16" cy="16" r="3" />
              </svg>
            ) : (
              <Image src={code === "yape" ? "/images/payments/yape-negative.png" : "/images/payments/plin.png"} alt="" width={code === "yape" ? 240 : 99} height={code === "yape" ? 300 : 99} unoptimized
                className={`size-12 object-contain ${code === "plin" ? "rounded-full ring-1 ring-brand-ink/60" : ""}`} />
            )}
          </span>
          {PAYMENT_METHOD_LABELS[code]}
        </span>
        <svg aria-hidden="true" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="pointer-events-none absolute -end-1 -top-1 size-5 rounded-full bg-brand-ink p-0.5 text-brand-surface opacity-0 ring-2 ring-brand-surface peer-checked:opacity-100"><path d="m4 8 2.5 2.5L12 5" /></svg>
      </label>)}
    </div>
  </fieldset>;
}
