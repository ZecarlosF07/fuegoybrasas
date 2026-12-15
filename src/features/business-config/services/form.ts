import type { BusinessConfig, OpeningPeriod } from "../types/config";
import { parseSolesToCents } from "@/lib/money/utils";

export function configFormPatch(form: FormData, periods: OpeningPeriod[], initial: BusinessConfig) {
  const amount=String(form.get("pickupExtraCents") ?? "").trim().replace(",",".");
  const cents=amount ? parseSolesToCents(amount) : null;
  if (cents!==null && cents>100000) throw Error("Cargo inválido");
  return {
    displayName: form.get("displayName"), whatsappE164: form.get("whatsappE164"), timezone: initial.timezone,
    address: form.get("address") || null, mapsUrl: form.get("mapsUrl") || null,
    locationVerified: form.has("locationVerified"), scheduleConfirmed: form.has("scheduleConfirmed"),
    openingPeriods: periods, pickupExtraCents: cents,
    pickupChargesVerified: form.has("pickupChargesVerified"), orderingEnabled: form.has("orderingEnabled"), loyaltyEnabled: form.has("loyaltyEnabled"),
  };
}
