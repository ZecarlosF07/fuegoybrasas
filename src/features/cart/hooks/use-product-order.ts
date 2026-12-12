"use client";

import { useState } from "react";

import { useCart } from "../components/cart-provider";
import { sendOrderActivity } from "../services/activity";
import { purchaseLine } from "../services/purchase";
import type { OperationError } from "@/contracts/types/result";
import { orderUnitPrice } from "@/features/catalog/services/presentation";
import type { CatalogItem } from "@/features/catalog/types/catalog";

export function useProductOrder(item: CatalogItem) {
  const cart = useCart();
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<OperationError | null>(null);
  const disabled = !cart.ready || cart.blocked || cart.external || cart.validating || item.availability !== "available" || orderUnitPrice(item) === null;
  function add(form: FormData) {
    if (disabled) return false;
    setError(null); setNotice(null);
    try {
      const line = purchaseLine(item, form, crypto.randomUUID());
      if (!cart.dispatch({ type: "addLine", line })) {
        setError({ code: "VALIDATION_ERROR", message: "No pudimos agregar este plato. Revisa los límites y el estado de tu pedido." });
        return false;
      }
      sendOrderActivity({ event: "cart_add", itemId: item.id, units: line.quantity });
      setNotice("Producto agregado. Puedes seguir eligiendo o revisar el pedido.");
      return true;
    } catch (cause) {
      setError({ code: "VALIDATION_ERROR", message: cause instanceof Error ? cause.message : "Revisa tus opciones." });
      return false;
    }
  }
  return { add, disabled, notice, error, recoveryPending: cart.blocked || cart.external };
}
