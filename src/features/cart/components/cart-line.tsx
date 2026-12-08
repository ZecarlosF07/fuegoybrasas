"use client";

import { useState } from "react";
import type { FormEvent } from "react";

import { useCart } from "./cart-provider";
import { ChoiceFields } from "./choice-fields";
import { QuantityStepper } from "./quantity-stepper";
import { purchaseLine } from "../services/purchase";
import type { CartLineProps } from "../types/cart";
import { Button } from "@/components/ui/button";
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
  const disabled = cart.blocked || cart.external || cart.validating;
  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!item) return;
    try {
      const form = new FormData(event.currentTarget);
      form.set("quantity", String(line.quantity));
      const updated = { ...purchaseLine(item, form, line.lineId), instructions: line.instructions, instructionsStatus: line.instructionsStatus };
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
        <button type="button" className="inline-flex min-h-12 items-center rounded-field px-2 text-sm font-semibold text-brand-action underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-action disabled:opacity-60" disabled={disabled} onClick={() => cart.dispatch({ type: "removeLine", lineId: line.lineId })} aria-label={`Eliminar ${itemName} del pedido`}>Eliminar</button>
      </div>
    </div>
    {choices.length > 0 && <p className="text-sm">Opciones: {choices.join(" · ")}</p>}
    {line.instructions && <p className="text-sm text-brand-muted wrap-anywhere">Indicaciones: {line.instructions}</p>}
    {priceChanged && <p>El precio de este plato cambió. Revisa el pedido para ver el importe actualizado.</p>}
    {!item && <p role="alert">Este plato ya no está en la carta. Elimínalo para continuar.</p>}
    {line.instructionsStatus === "needs_review" && <div className="space-y-2 py-2">
      <p role="alert">Las indicaciones de este producto no se recuperaron. Puedes añadir una nota al pedido.</p>
      <Button variant="secondary" disabled={disabled} onClick={() => cart.dispatch({ type: "editLine", line: { ...line, instructions: "", instructionsStatus: "ready" } })}>Confirmar sin indicaciones</Button>
    </div>}
    {choicesChanged && <p role="alert">Hay opciones retiradas. Revisa y guarda las opciones vigentes.</p>}
    {item && item.optionGroups.length > 0 && <details open={choicesChanged}>
      <summary className="min-h-12 w-fit cursor-pointer rounded-field py-3 text-sm font-semibold text-brand-action focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-action sm:ml-[4.75rem] md:ml-[5.75rem]">
        Editar opciones
      </summary>
      <form method="post" onSubmit={save} className="space-y-4 py-2">
        <ChoiceFields item={item} selected={line.choiceIds} disabled={disabled} prefix={line.lineId} />
        {priceChanged && <p className="text-sm text-brand-muted">Guardar este plato también acepta su precio actualizado con las opciones que elijas.</p>}
        <Button type="submit" variant="secondary" disabled={disabled}>{priceChanged ? "Guardar y aceptar el precio actual" : "Guardar opciones"}</Button>
      </form>
    </details>}
    {message && <p role="status" className="text-brand-success">{message}</p>}
  </article>;
}
