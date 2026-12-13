import type { CardPinFieldsProps } from "../types/loyalty";
import { TextField } from "@/components/ui/text-field";

export function CardPinFields({ creating = false, disabled, errors }: CardPinFieldsProps) {
  return <>
    <TextField id="card-pin" name="pin" label={creating ? "Crea un PIN de seis dígitos" : "Tu PIN"} type="password" inputMode="numeric"
      autoComplete={creating ? "new-password" : "current-password"} help={creating ? undefined : "6 dígitos"} maxLength={6} disabled={disabled} error={errors?.pin?.[0]} required />
    {creating && <TextField id="card-pin-confirmation" name="confirmPin" label="Confirma tu PIN" type="password" inputMode="numeric"
      autoComplete="new-password" maxLength={6} disabled={disabled} error={errors?.confirmPin?.[0]} required />}
  </>;
}
