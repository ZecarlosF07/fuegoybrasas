"use client";

import { useState } from "react";
import type { FormEvent } from "react";

import { useCart } from "./cart-provider";
import { ChoiceFields } from "./choice-fields";
import { QuantityStepper } from "./quantity-stepper";
import { purchaseLine } from "../services/purchase";
import type { CartLineProps } from "../types/cart";
import { Button } from "@/components/ui/button";
import { TextField } from "@/components/ui/text-field";
import { ProductImage } from "@/features/catalog/components/product-image";
import { orderUnitPrice } from "@/features/catalog/services/presentation";
import { formatPen } from "@/lib/money/utils";

export function CartLineEditor({ line, item }: CartLineProps) {
  const cart = useCart();
  const [message, setMessage] = useState<string | null>(null);
  const availableChoices = item?.optionGroups.flatMap((group) => group.choices) ?? [];
  const knownChoices = new Set(availableChoices.map((choice) => choice.id));
  const basePrice = item ? orderUnitPrice(item) : null;
  const currentExtras = availableChoices.filter((choice) => line.choiceIds.includes(choice.id))
    .reduce((sum, choice) => sum + choice.extraPriceCents, 0);
  const priceChanged = basePrice !== null && basePrice + currentExtras !== line.observedUnitPriceCents;
  const choicesChanged = Boolean(item && line.choiceIds.some((id) => !knownChoices.has(id)));
  const disabled = cart.blocked || cart.expired || cart.external || cart.validating;
  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!item) return;
    try {
      const form = new FormData(event.currentTarget);
      form.set("quantity", String(line.quantity));
      const updated = purchaseLine(item, form, line.lineId);
      if (cart.dispatch({ type: "editLine", line: updated })) setMessage("Producto actualizado. Revisa el pedido antes de continuar.");
    } catch (cause) { cart.setError({ code: "VALIDATION_ERROR", message: cause instanceof Error ? cause.message : "Revisa el producto." }); }
  }
  const { name, portion, choices } = line.displaySnapshot;
  const itemName = portion ? `${name}, ${portion}` : name;
  return <article className="px-3 py-2 md:px-4 md:py-3">
    <div className="grid items-start gap-x-3 gap-y-1 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center">
      <div className="flex min-w-0 gap-3">
        <ProductImage item={item} thumbnail />
        <div className="min-w-0">
          <h2 className="font-semibold wrap-anywhere">{name}</h2>
          {portion && <p className="text-sm text-brand-muted">{portion}</p>}
          <p className="font-bold tabular-nums text-brand-action">
            {formatPen(line.quantity * line.observedUnitPriceCents)}
            {line.quantity > 1 && <span className="ml-2 whitespace-nowrap text-sm font-normal text-brand-muted">{formatPen(line.observedUnitPriceCents)} c/u</span>}
          </p>
        </div>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-2">
        {item?.availability === "available" && <QuantityStepper compact itemName={itemName} quantity={line.quantity} disabled={disabled}
          onChange={(quantity) => { if (cart.dispatch({ type: "setQuantity", lineId: line.lineId, quantity })) setMessage(null); }} />}
        <button type="button" className="inline-flex min-h-12 items-center rounded-field px-2 text-sm font-semibold text-brand-action underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-action disabled:opacity-60" disabled={disabled} onClick={() => cart.dispatch({ type: "removeLine", lineId: line.lineId })} aria-label={`Retirar ${itemName}`}>Retirar</button>
      </div>
    </div>
    {choices.length > 0 && <p className="text-sm">Opciones: {choices.join(" · ")}</p>}
    {line.instructions && <p className="text-sm wrap-anywhere">Indicaciones: {line.instructions}</p>}
    {priceChanged && <p>El precio de este plato cambió. Revisa el pedido para ver el importe actualizado.</p>}
    {!item && <p role="alert">El producto ya no está disponible en la carta. Puedes retirarlo y volver a elegir.</p>}
    {line.instructionsStatus === "needs_review" && <p role="alert">Las indicaciones de este producto no se recuperaron. Escríbelas de nuevo o confirma expresamente continuar sin ellas.</p>}
    {choicesChanged && <p role="alert">Hay opciones retiradas. Revisa y guarda las opciones vigentes.</p>}
    {item && <details open={choicesChanged || line.instructionsStatus === "needs_review"}>
      <summary className="min-h-12 w-fit cursor-pointer rounded-field py-3 text-sm font-semibold text-brand-action focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-action sm:ml-[4.75rem] md:ml-[5.75rem]">
        {item.optionGroups.length ? "Editar opciones e indicaciones" : "Editar indicaciones"}
      </summary>
      <form method="post" onSubmit={save} className="space-y-4 py-2">
        <ChoiceFields item={item} selected={line.choiceIds} disabled={disabled} prefix={line.lineId} />
        <TextField id={`${line.lineId}-instructions`} label="Indicaciones del producto (opcional)" name="instructions" maxLength={200} defaultValue={line.instructions} disabled={disabled} />
        {priceChanged && <p className="text-sm text-brand-muted">Guardar este plato también acepta su precio actualizado con las opciones que elijas.</p>}
        <Button type="submit" variant="secondary" disabled={disabled}>{priceChanged ? "Guardar y aceptar el precio actual" : "Guardar producto e indicaciones"}</Button>
      </form>
      {line.instructionsStatus === "needs_review" && <Button variant="secondary" disabled={disabled} onClick={() => cart.dispatch({ type: "editLine", line: { ...line, instructions: "", instructionsStatus: "ready" } })}>Confirmar sin indicaciones</Button>}
    </details>}
    {message && <p role="status" className="text-brand-success">{message}</p>}
  </article>;
}
