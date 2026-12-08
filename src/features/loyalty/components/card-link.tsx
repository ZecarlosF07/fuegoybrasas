"use client";

import Image from "next/image";
import { useEffect, useState } from "react";

import { getPrivateCardLinkAction, openCardLinkAction } from "../server/card-access-actions";
import type { CardLinkDestination, OpenCardLinkProps, PrivateCardLink } from "../types/loyalty";
import { cardKeySchema } from "../validation/schemas";
import { Button } from "@/components/ui/button";
import { FormFeedback } from "@/components/ui/form-feedback";
import { useServerWork } from "@/components/ui/hooks/use-server-work";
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
  if (!key) return <>
    {children}
    {!hasCard && <details className="rounded-card border border-brand-border bg-brand-surface">
      <summary className="min-h-12 cursor-pointer rounded-card px-4 py-3 font-semibold text-brand-action focus-visible:outline-2 focus-visible:outline-brand-action">Ya tengo una tarjeta</summary>
      <p className="px-4 pb-4 text-sm text-brand-muted">Abre tu enlace guardado o escanea tu QR. Si perdiste el acceso, lleva una referencia de compra al local para que te ayuden a recuperarlo.</p>
    </details>}
  </>;
  async function open() {
    const result = await work.execute(() => openCardLinkAction(key));
    if (result?.ok) window.location.replace(result.data.destination);
  }
  return <section className="space-y-4 rounded-card border border-brand-border bg-brand-surface p-4 md:p-6">
    <h1 className="font-brand text-brand-mobile font-bold">Abre tu tarjeta</h1>
    <p className="text-brand-muted">Podrás consultar tus sellos y premios desde este dispositivo.</p>
    <FormFeedback error={work.error} />
    <Button className="w-full" onClick={open} disabled={work.pending} aria-busy={work.pending}>{work.pending ? "Abriendo tarjeta…" : "Abrir mi tarjeta"}</Button>
    <Button className="w-full" variant="secondary" disabled={work.pending} onClick={() => { setKey(null); setError(null); }}>{hasCard ? "Volver a mi tarjeta guardada" : "Volver al registro"}</Button>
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
