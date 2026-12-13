import type { CardPhoneFieldProps } from "../types/card-phone-field";
import { TextField } from "@/components/ui/text-field";

export function CardPhoneField({ id, autoComplete, disabled, error, label = "Celular" }: CardPhoneFieldProps) {
  return <TextField id={id} name="phone" label={label} type="tel" inputMode="tel" autoComplete={autoComplete} maxLength={24}
    placeholder="999 999 999" className="ps-24" leading={<>
      <span aria-hidden="true" className="grid h-3.5 w-5 grid-cols-3 overflow-hidden rounded-xs ring-1 ring-brand-border">
        <span className="bg-brand-action" /><span className="bg-brand-surface" /><span className="bg-brand-action" />
      </span>
      <span><span className="sr-only">Código de Perú </span>+51</span>
      <span aria-hidden="true" className="h-5 border-s border-brand-border" />
    </>}
    disabled={disabled} error={error} required />;
}
