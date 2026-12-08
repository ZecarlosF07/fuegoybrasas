"use client";

import { useCart } from "./cart-provider";
import { TextField } from "@/components/ui/text-field";

export function CheckoutFields() {
  const cart = useCart();
  return <TextField id="instructions" label="Nota para tu pedido (opcional)" placeholder="Ej. sin ají" value={cart.draft.checkout.instructions}
    maxLength={500} disabled={cart.validating} onChange={(event) => cart.dispatch({ type: "setCheckout", fields: { instructions: event.target.value } })} />;
}
