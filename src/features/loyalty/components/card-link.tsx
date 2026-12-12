"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { FormEvent } from "react";

import { CardPinFields } from "./card-pin-fields";
import { loginCardWithPinAction, openCardLinkAction } from "../server/card-access-actions";
import type { CardLinkDestination, OpenCardLinkProps } from "../types/loyalty";
import { cardKeySchema } from "../validation/schemas";
import { Button } from "@/components/ui/button";
import { buttonClasses } from "@/components/ui/button-classes";
import { FormFeedback } from "@/components/ui/form-feedback";
import { useServerWork } from "@/components/ui/hooks/use-server-work";
import { SubmitButton } from "@/components/ui/submit-button";
import { TextField } from "@/components/ui/text-field";

export function OpenCardLink({ hasCard = false, offer, children }: OpenCardLinkProps) {
  const [key, setKey] = useState<string | null>(null);
  const work = useServerWork<CardLinkDestination>();
  const { setError } = work;
  useEffect(() => {
    function readFragment() {
      if (!window.location.hash) return;
      const parsed = cardKeySchema.safeParse(new URLSearchParams(window.location.hash.slice(1)).get("tarjeta"));
      window.history.replaceState(null, "", window.location.pathname + window.location.search);
      queueMicrotask(() => { setKey(parsed.success ? parsed.data : null); setError(null); });
    }
    readFragment();
    window.addEventListener("hashchange", readFragment);
    return () => window.removeEventListener("hashchange", readFragment);
  }, [setError]);
  async function open(cardKey: string) {
    const result = await work.execute(() => openCardLinkAction(cardKey));
    if (result?.ok) window.location.replace(result.data.destination);
  }

  async function submitLogin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const result = await work.execute(() => loginCardWithPinAction({ phone: form.get("phone"), pin: form.get("pin") }));
    if (result?.ok) window.location.replace(result.data.destination);
  }

  if (!key && hasCard) return <>{children}</>;
  if (!key) return <>
    <section className="space-y-4 rounded-card border border-brand-border bg-brand-surface p-4 md:p-6">
      <h1 className="font-brand text-brand-mobile font-bold">Iniciar sesión</h1>
      <form method="post" onSubmit={submitLogin} noValidate className="space-y-4">
        <TextField id="card-login-phone" name="phone" label="Celular" type="tel" inputMode="tel" autoComplete="username" maxLength={24}
          placeholder="999 999 999" className="ps-24" leading={<>
            <span aria-hidden="true" className="grid h-3.5 w-5 grid-cols-3 overflow-hidden rounded-xs ring-1 ring-brand-border">
              <span className="bg-red-600" /><span className="bg-white" /><span className="bg-red-600" />
            </span>
            <span><span className="sr-only">Código de Perú </span>+51</span>
            <span aria-hidden="true" className="h-5 border-s border-brand-border" />
          </>}
          disabled={work.pending} error={work.error?.fieldErrors?.phone?.[0]} required />
        <CardPinFields disabled={work.pending} errors={work.error?.fieldErrors} />
        <FormFeedback error={work.error} />
        <SubmitButton pending={work.pending} label="Iniciar sesión" pendingLabel="Abriendo tarjeta…" />
      </form>
      <details className="border-t border-brand-border">
        <summary className="min-h-12 cursor-pointer rounded-field py-3 text-sm font-semibold text-brand-action focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-action">Olvidé mi PIN o todavía no tengo uno</summary>
        <p className="text-sm text-brand-muted">Si tu tarjeta ya está abierta en otro dispositivo, configura el PIN desde allí. Si perdiste el acceso, lleva una referencia de compra al local para recuperarlo.</p>
      </details>
    </section>
    <section aria-label="Crear tarjeta" className="space-y-3 rounded-card border border-brand-border bg-brand-subtle p-4 md:p-6">
      {offer?.enabled && <p className="font-semibold">{offer.target} sellos = 1 {offer.rewardName}</p>}
      {offer?.enabled && <p className="text-sm text-brand-muted">Pide tu sello al recibir tu compra pagada en el local.</p>}
      <Link className={`${buttonClasses("secondary")} w-full`} href="/mi-tarjeta/crear">Crear tarjeta</Link>
    </section>
  </>;
  return <section className="space-y-4 rounded-card border border-brand-border bg-brand-surface p-4 md:p-6">
    <h1 className="font-brand text-brand-mobile font-bold">Abre tu tarjeta</h1>
    <p className="text-brand-muted">Abre tu tarjeta para configurar el PIN con el que volverás a iniciar sesión.</p>
    <FormFeedback error={work.error} />
    <Button className="w-full" onClick={() => { void open(key); }} disabled={work.pending} aria-busy={work.pending}>{work.pending ? "Abriendo tarjeta…" : "Abrir mi tarjeta"}</Button>
    <Button className="w-full" variant="secondary" disabled={work.pending} onClick={() => { setKey(null); setError(null); }}>{hasCard ? "Volver a mi tarjeta guardada" : "Volver a iniciar sesión"}</Button>
  </section>;
}
