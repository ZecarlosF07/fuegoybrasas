"use client";

import type { FormEvent } from "react";

import { CardPinFields } from "./card-pin-fields";
import { configureCardPinAction } from "../server/card-access-actions";
import { FormFeedback } from "@/components/ui/form-feedback";
import { useServerWork } from "@/components/ui/hooks/use-server-work";
import { SubmitButton } from "@/components/ui/submit-button";

export function ConfigureCardPin() {
  const work = useServerWork<void>();
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const result = await work.execute(() => configureCardPinAction({ pin: form.get("pin"), confirmPin: form.get("confirmPin") }));
    if (result?.ok) window.location.reload();
  }
  return <section className="space-y-3 rounded-card border border-brand-border bg-brand-surface p-4 md:p-6">
    <h2 className="text-xl font-bold">Configura tu PIN</h2>
    <p>Con tu celular y este PIN podrás volver a entrar desde cualquier dispositivo. Conservas tus sellos y premios.</p>
    <form method="post" onSubmit={submit} noValidate className="space-y-4">
      <FormFeedback error={work.error} />
      <CardPinFields creating disabled={work.pending} errors={work.error?.fieldErrors} />
      <SubmitButton pending={work.pending} label="Guardar mi PIN" pendingLabel="Guardando PIN…" />
    </form>
  </section>;
}
