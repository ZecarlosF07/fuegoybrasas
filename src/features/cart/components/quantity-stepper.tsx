import { CART_MAX_QUANTITY } from "../constants";
import type { QuantityStepperProps } from "../types/cart";

const CONTROL_CLASSES = "grid size-12 shrink-0 place-items-center rounded-button border border-brand-control-border bg-brand-surface text-xl font-bold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-action hover:bg-brand-subtle aria-disabled:cursor-not-allowed aria-disabled:text-brand-muted disabled:cursor-not-allowed disabled:text-brand-muted motion-safe:transition-[scale,background-color] motion-safe:duration-feedback motion-safe:ease-out motion-safe:active:scale-[0.94] motion-safe:aria-disabled:active:scale-100";

export function QuantityStepper({ quantity, itemName, onChange, disabled, compact = false }: QuantityStepperProps) {
  const atMinimum = quantity <= 1;
  const atMaximum = quantity >= CART_MAX_QUANTITY;
  return <div className={compact ? "" : "space-y-2"}>
    {!compact && <p className="font-semibold">Cantidad</p>}
    <div role="group" aria-label={`Cantidad de ${itemName}`} className={`flex items-center ${compact ? "" : "gap-2"}`}>
      <button type="button" className={CONTROL_CLASSES} aria-label={`Reducir cantidad de ${itemName}`} disabled={disabled} aria-disabled={atMinimum} onClick={() => { if (!atMinimum) onChange(quantity - 1); }}>−</button>
      <output aria-label={`Unidades de ${itemName}`} className={`text-center font-bold tabular-nums ${compact ? "min-w-8 px-1 text-base" : "min-w-12 text-lg"}`}><span key={quantity} className="inline-block motion-safe:animate-value-change">{quantity}</span></output>
      <button type="button" className={CONTROL_CLASSES} aria-label={`Aumentar cantidad de ${itemName}`} disabled={disabled} aria-disabled={atMaximum} onClick={() => { if (!atMaximum) onChange(quantity + 1); }}>+</button>
    </div>
  </div>;
}
