"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import type { FormEvent } from "react";

import { getPrivateCardLinkAction, openCardLinkAction } from "../server/card-access-actions";
import type { CardLinkDestination, OpenCardLinkProps, PrivateCardLink } from "../types/loyalty";
import { cardKeySchema } from "../validation/schemas";
import { Button } from "@/components/ui/button";
import { buttonClasses } from "@/components/ui/button-classes";
import { FormFeedback } from "@/components/ui/form-feedback";
import { useServerWork } from "@/components/ui/hooks/use-server-work";
import { SubmitButton } from "@/components/ui/submit-button";
import { TextField } from "@/components/ui/text-field";
import { failure } from "@/contracts/services/result";

export function OpenCardLink({ hasCard = false, children }: OpenCardLinkProps) {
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

  function submitLink(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const value = new FormData(event.currentTarget).get("privateLink");
    const link = typeof value === "string" && URL.canParse(value.trim()) ? new URL(value.trim()) : null;
    const parsed = cardKeySchema.safeParse(link && new URLSearchParams(link.hash.slice(1)).get("tarjeta"));
    if (!link || link.origin !== window.location.origin || link.pathname !== "/mi-tarjeta/acceso" || !parsed.success) {
      setError({ code: "VALIDATION_ERROR", message: "Pega el enlace completo que guardaste al crear tu tarjeta." });
      return;
    }
    void open(parsed.data);
  }

  if (!key && hasCard) return <>{children}</>;
  if (!key) return <>
    <section className="space-y-4 rounded-card border border-brand-border bg-brand-surface p-4 md:p-6">
      <h1 className="font-brand text-brand-mobile font-bold">Iniciar sesión</h1>
      <form method="post" onSubmit={submitLink} noValidate className="space-y-4">
        <TextField id="card-login-link" name="privateLink" label="Enlace privado de tu tarjeta" type="url" maxLength={512} autoComplete="off" spellCheck={false}
          help="Pega tu enlace guardado o escanea el QR directamente con la cámara." disabled={work.pending} required />
        <FormFeedback error={work.error} />
        <SubmitButton pending={work.pending} label="Iniciar sesión" pendingLabel="Abriendo tarjeta…" />
      </form>
      <details className="border-t border-brand-border">
        <summary className="min-h-12 cursor-pointer rounded-field py-3 text-sm font-semibold text-brand-action focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-action">Perdí el acceso a mi tarjeta</summary>
        <p className="text-sm text-brand-muted">Lleva una referencia de compra al local para que te ayuden a recuperar el acceso.</p>
      </details>
    </section>
    <Link className={`${buttonClasses("secondary")} w-full`} href="/mi-tarjeta/crear">Crear tarjeta</Link>
  </>;
  return <section className="space-y-4 rounded-card border border-brand-border bg-brand-surface p-4 md:p-6">
    <h1 className="font-brand text-brand-mobile font-bold">Abre tu tarjeta</h1>
    <p className="text-brand-muted">Podrás consultar tus sellos y premios desde este dispositivo.</p>
    <FormFeedback error={work.error} />
    <Button className="w-full" onClick={() => { void open(key); }} disabled={work.pending} aria-busy={work.pending}>{work.pending ? "Abriendo tarjeta…" : "Abrir mi tarjeta"}</Button>
    <Button className="w-full" variant="secondary" disabled={work.pending} onClick={() => { setKey(null); setError(null); }}>{hasCard ? "Volver a mi tarjeta guardada" : "Volver a iniciar sesión"}</Button>
  </section>;
}

export function SaveCardLink() {
  const [value, setValue] = useState<PrivateCardLink | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const work = useServerWork<PrivateCardLink>();
  async function copy() {
    setMessage(null);
    const result = await work.execute(async () => {
      const link = await getPrivateCardLinkAction();
      if (!link.ok) return link;
      setValue(link.data);
      try { await navigator.clipboard.writeText(link.data.link); }
      catch { return failure({ code: "SERVICE_UNAVAILABLE", message: "El enlace está preparado, pero no se pudo copiar. Selecciona el texto visible y guárdalo en privado." }, link.requestId); }
      return link;
    });
    if (result?.ok) setMessage("Enlace copiado. Guárdalo en un lugar privado para volver a abrir tu tarjeta.");
  }
  return <section className="space-y-4 rounded-card border border-brand-border bg-brand-surface p-4 md:p-6">
    <h2 className="text-xl font-bold">Guardar mi tarjeta</h2>
    <p>Guarda el enlace privado para abrir tu tarjeta en otro celular. Quien lo tenga podrá ver tus sellos e indicaciones.</p>
    <Button variant="secondary" onClick={copy} disabled={work.pending} aria-busy={work.pending}>{work.pending ? "Preparando enlace privado…" : "Copiar enlace y mostrar QR"}</Button>
    <FormFeedback error={work.error} message={message} />
    {value && <div className="space-y-4"><TextField id="privateCardLink" label="Enlace privado de mi tarjeta" value={value.link} readOnly help="Si no se pudo copiar, selecciona este texto y guárdalo. No lo compartas con otras personas." />
      <Image src={value.qr} alt="QR privado para abrir esta tarjeta" width={256} height={256} unoptimized className="max-w-full" /></div>}
  </section>;
}
