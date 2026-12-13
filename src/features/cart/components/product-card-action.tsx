"use client";

import Link from "next/link";
import { useState } from "react";

import { useProductOrder } from "../hooks/use-product-order";
import type { ProductCardActionProps } from "../types/cart";
import { Button } from "@/components/ui/button";
import { buttonClasses } from "@/components/ui/button-classes";

export function ProductCardAction({ item, orderingEnabled, detailHref, featured }: ProductCardActionProps) {
  const order = useProductOrder(item);
  const [addedCount, setAddedCount] = useState(0);
  if (!orderingEnabled || item.availability !== "available") return null;
  if (item.optionGroups.some((group) => group.minChoices > 0)) return <Link href={detailHref} className={buttonClasses("primary")}>Elegir opciones</Link>;
  function add() {
    const form = new FormData();
    form.set("quantity", "1");
    if (order.add(form)) setAddedCount((previous) => previous + 1);
  }
  const label = order.notice ? "Agregar otro" : featured ? "Agregar promoción" : "Agregar al pedido";
  const productName = item.name + (item.portionLabel ? ", " + item.portionLabel : "");
  return <div className="space-y-2">
    <Button onClick={add} disabled={order.disabled} className="w-full" aria-label={`${label}: ${productName}`}>{label} <span key={addedCount} aria-hidden="true" className={order.notice ? "motion-safe:animate-value-change" : ""}>{order.notice ? "✓" : "+"}</span></Button>
    <p role="status" aria-atomic="true" className="sr-only">{order.notice && (addedCount === 1 ? `Agregado. ${productName} está en tu pedido.` : `Agregado. Añadiste ${addedCount} veces ${productName}.`)}</p>
    {order.error && <p role="alert" className="text-sm text-brand-danger">{order.error.message}</p>}
    {order.recoveryPending && <Link href="/pedido" className="inline-flex min-h-12 items-center text-sm underline">Resolver borrador pendiente</Link>}
  </div>;
}
