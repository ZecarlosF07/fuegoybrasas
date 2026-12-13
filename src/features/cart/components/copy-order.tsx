"use client";

import { useState } from "react";

import type { LongOrder } from "../types/cart";
import { AsyncButton } from "@/components/ui/async-button";
import { failure, success } from "@/contracts/services/result";

export function CopyOrder({ message, deadline }: LongOrder) {
  const [copied, setCopied] = useState(false);
  async function copy() {
    setCopied(false);
    if (performance.now() >= deadline) {
      return failure({ code: "CATALOG_CHANGED", message: "La revisión expiró. Vuelve a validar el pedido antes de copiarlo." }, "copy");
    }
    try {
      await navigator.clipboard.writeText(message.message);
      setCopied(true);
      return success(undefined, "copy");
    } catch {
      return failure({ code: "SERVICE_UNAVAILABLE", message: "Selecciona el texto del pedido y cópialo manualmente." }, "copy");
    }
  }
  return <>
    <AsyncButton label="Copiar pedido" pendingLabel="Copiando…" action={copy} />
    {copied && <p role="status">Pedido copiado. Pégalo en el chat antes de enviar.</p>}
  </>;
}
