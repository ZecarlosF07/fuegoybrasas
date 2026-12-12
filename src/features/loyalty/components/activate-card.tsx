"use client";

import Link from "next/link";
import type { FormEvent } from "react";

import { CardPinFields } from "./card-pin-fields";
import { LOYALTY_TERMS_VERSION } from "../constants";
import { registerCardAction } from "../server/card-access-actions";
import type { ActivationProps, Card } from "../types/loyalty";
import { CheckboxField } from "@/components/ui/checkbox-field";
import { FormFeedback } from "@/components/ui/form-feedback";
import { useServerWork } from "@/components/ui/hooks/use-server-work";
import { SubmitButton } from "@/components/ui/submit-button";
import { TextField } from "@/components/ui/text-field";

export function ActivateCard({ offer, accessReady }: ActivationProps) {
  const work = useServerWork<Card>();
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const result = await work.execute(() => registerCardAction({ displayName: form.get("displayName"), phone: form.get("phone"), pin: form.get("pin"),
      confirmPin: form.get("confirmPin"), termsVersion: offer.termsVersion, termsAccepted: form.get("termsAccepted") === "on" }));
    if (result?.ok) window.location.replace("/mi-tarjeta");
  }
  const ready = accessReady && offer.enabled && offer.termsVersion === LOYALTY_TERMS_VERSION;
  return <form method="post" onSubmit={submit} noValidate className="overflow-hidden rounded-card border border-brand-border bg-brand-surface">
    <header className="space-y-2 bg-brand-action p-4 text-brand-surface md:px-6 md:py-5">
      <h1 className="font-brand text-brand-mobile font-bold">Crear mi tarjeta</h1>
      <p className="font-bold text-brand-primary">{offer.target} sellos = 1 {offer.rewardName}</p>
      <p className="text-sm">Pide tu sello al recibir tu compra pagada en el local.</p>
    </header>
    <div className="space-y-4 p-4 md:p-6">
      {!ready && <p role="status">El programa está pausado o sus condiciones necesitan revisión. Puedes pedir como invitado.</p>}
      <FormFeedback error={work.error} />
      <TextField id="displayName" name="displayName" label="Tu apodo" autoComplete="nickname" maxLength={80} disabled={work.pending || !ready} error={work.error?.fieldErrors?.displayName?.[0]} required />
      <TextField id="phone" name="phone" type="tel" label="Tu celular peruano" autoComplete="tel" inputMode="tel" maxLength={24} disabled={work.pending || !ready} error={work.error?.fieldErrors?.phone?.[0]} required />
      <CardPinFields creating disabled={work.pending || !ready} errors={work.error?.fieldErrors} />
      <div>
        <CheckboxField id="termsAccepted" name="termsAccepted" label="Leí y acepto las condiciones vigentes de la tarjeta" disabled={work.pending || !ready} />
        <Link href="/condiciones-tarjeta" className="inline-flex min-h-12 items-center rounded-field text-sm font-semibold text-brand-action underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-action">Leer condiciones</Link>
      </div>
      <SubmitButton pending={work.pending} label="Crear mi tarjeta" pendingLabel="Creando tarjeta…" disabled={!ready} />
    </div>
  </form>;
}
