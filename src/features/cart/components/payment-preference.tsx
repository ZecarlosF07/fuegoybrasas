"use client";

import { useCart } from "./cart-provider";
import { PAYMENT_METHOD_LABELS } from "../constants";
import { paymentPreferenceSchema } from "../validation/schemas";
import { SelectField } from "@/components/ui/select-field";

export function PaymentPreference() {
  const cart = useCart();
  return <SelectField id="payment-preference" label="Método de pago (opcional)" help="Lo coordinas con el local por WhatsApp."
    value={cart.draft.checkout.paymentPreference ?? ""} disabled={cart.validating}
    onChange={(event) => {
      const preference = paymentPreferenceSchema.nullable().safeParse(event.currentTarget.value || null);
      if (preference.success) cart.dispatch({ type: "setCheckout", fields: { paymentPreference: preference.data } });
    }}>
    <option value="">Decidir por WhatsApp</option>
    {Object.entries(PAYMENT_METHOD_LABELS).map(([code, label]) => <option key={code} value={code}>{label}</option>)}
  </SelectField>;
}
