"use client";

import Image from "next/image";
import { useEffect, useImperativeHandle, useRef, useState } from "react";

import { Button } from "@/components/ui/button";
import { CheckboxField } from "@/components/ui/checkbox-field";
import { FormFeedback } from "@/components/ui/form-feedback";
import type { OperationError } from "@/contracts/types/result";
import { CATALOG_REFERENCE_IMAGES } from "@/features/catalog/media";
import { MAX_IMAGE_BYTES } from "@/features/catalog-admin/constants";
import { clearMediaJournal, checkImage, prepareImageJournal, readMediaJournal, removeImage, uploadImage, writeMediaJournal } from "@/features/catalog-admin/services/media";
import type { ImageEditorProps } from "@/features/catalog-admin/types/catalog-admin";
import type { MediaJournal } from "@/features/catalog-admin/types/media";
import { getPublicEnvironment } from "@/lib/env/public";

export function ImageEditor({ combined, onSelection, saveRef, slug, itemId, actorUserId, currentPath, disabled, onAssociate, onBusyChange }: ImageEditorProps) {
  const [reference, setReference] = useState<MediaJournal | null>(null);
  const [exists, setExists] = useState(false);
  const [ready, setReady] = useState(false);
  const [pending, setPending] = useState<string | null>(null);
  const [error, setError] = useState<OperationError | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const fileInput = useRef<HTMLInputElement>(null);
  const [approved, approve] = useState(false);
  const [preview, setPreview] = useState("");
  useEffect(() => () => { if (preview) URL.revokeObjectURL(preview); }, [preview]);
  function selectPhoto() {
    const file = fileInput.current?.files?.[0];
    onSelection(false); approve(false); setError(null); setMessage(null); setPreview("");
    if (!file) return;
    if (!file.size || file.size > MAX_IMAGE_BYTES || !["image/jpeg","image/png","image/webp"].includes(file.type)) {
      setError({code:"VALIDATION_ERROR",message:"Elige un JPEG, PNG o WebP de hasta 3 MiB."}); return;
    }
    onSelection(true); setPreview(URL.createObjectURL(file));
  }
  const running = useRef(false);
  useEffect(() => {
    let active = true;
    queueMicrotask(() => {
      if (!active) return;
      try {
        const stored = readMediaJournal(actorUserId);
        if (stored?.imagePath === currentPath) { clearMediaJournal(); setReference(null); }
        else setReference(stored);
        setReady(true);
      } catch { setError({ code: "SERVICE_UNAVAILABLE", message: "No pudimos leer la referencia de fotografía. Habilita el almacenamiento local." }); }
    });
    return () => { active = false; };
  }, [actorUserId, currentPath]);
  async function run(label: string, action: () => Promise<void>) {
    if (disabled || running.current || !ready) return;
    running.current = true; onBusyChange(true); setPending(label); setError(null); setMessage(null);
    try { await action(); }
    catch (failure) { setError({ code: "OPERATION_UNCERTAIN", message: failure instanceof Error ? failure.message : "No pudimos comprobar la operación. Conserva la referencia." }); }
    finally { running.current = false; onBusyChange(false); setPending(null); }
  }
  function approvedInput() {
    document.getElementById("photo-approved")?.focus();
  }
  async function save() {
    if (reference && (reference.itemId !== itemId || reference.cleanupId)) return;
    await run("save", async () => {
      if (reference && (exists || await checkImage(reference))) {
        setExists(true);
        await onAssociate(reference.imagePath);
        return;
      }
      const file = fileInput.current?.files?.[0];
      if (!file || !approved) {
        approvedInput();
        setMessage(file ? "Confirma que la foto es del plato y tienes permiso para usarla." : "Selecciona la misma foto y confirma su uso para continuar.");
        return;
      }
      const journal = await prepareImageJournal(file, actorUserId, itemId, reference);
      writeMediaJournal(journal); setReference(journal);
      await uploadImage(file, journal); setExists(true);
      await onAssociate(journal.imagePath);
    });
  }
  useImperativeHandle(saveRef,()=>save);
  async function discard() {
    if (!reference || !window.confirm("¿Descartar la carga pendiente? La foto publicada se conserva.")) return;
    await run("remove", async () => {
      const cleanup = {...reference,cleanupId:reference.cleanupId ?? crypto.randomUUID()};
      setReference(cleanup);
      await removeImage(cleanup);
      setReference(null); setExists(false); onSelection(false); setPreview(""); approve(false);
      if (fileInput.current) fileInput.current.value="";
      setMessage("Carga descartada.");
    });
  }
  const isBusy = disabled || Boolean(pending) || !ready;
  const other = reference && reference.itemId !== itemId;
  const stored = exists && reference && !other ? reference.imagePath : currentPath;
  const fallback = Object.hasOwn(CATALOG_REFERENCE_IMAGES,slug) ? CATALOG_REFERENCE_IMAGES[slug] : null;
  const remote = stored ? getPublicEnvironment().NEXT_PUBLIC_SUPABASE_URL+"/storage/v1/object/public/catalog-media/"+stored : "";
  const src = preview || remote || (fallback ? "/images/menu/"+fallback+".webp" : "");
  const canChoose = !other && !exists && !reference?.cleanupId && !(preview && reference);
  const caption = preview || (exists && !other) ? "Vista previa" : stored ? "Foto actual" : "Imagen referencial actual";
  return <section className="space-y-1" aria-label="Fotografía del producto">
    <h3 className="sr-only">Fotografía</h3>
    <FormFeedback error={error} message={message} />
    <div className="flex items-center gap-3">
      {src && <figure className="w-2/5 max-w-48 shrink-0 space-y-1">
        <Image src={src} alt={caption} unoptimized={Boolean(preview)} width={320} height={240} className="aspect-4/3 w-full rounded-field object-contain" />
        <figcaption className="text-center text-xs text-brand-muted">{caption==="Imagen referencial actual"?"Referencial":caption}</figcaption>
      </figure>}
      {canChoose && <div className="min-w-0 flex-1 space-y-1">
        <input ref={fileInput} id="product-photo" type="file" aria-label="Seleccionar fotografía" onChange={selectPhoto}
          accept="image/jpeg,image/png,image/webp" disabled={isBusy} className="peer sr-only" />
        <label htmlFor="product-photo" className="grid min-h-12 cursor-pointer place-items-center rounded-button border border-brand-control-border px-1 text-center text-sm font-bold text-brand-action peer-focus-visible:outline-2 peer-disabled:opacity-50">
          {preview?"Elegir otra foto":"Elegir foto"}
        </label>
        <p className="text-xs text-brand-muted">JPEG, PNG o WebP · Máx. 3 MiB y 4096 × 4096 px</p>
      </div>}
    </div>
    {preview && canChoose && <CheckboxField id="photo-approved" label="Foto del plato con uso autorizado" checked={approved} onChange={e=>approve(e.target.checked)} disabled={isBusy} />}
    {reference && !pending && <p className="text-sm">{other?"Hay una carga pendiente de otro producto. Abre su ficha para continuar.":reference.cleanupId?"Termina de descartar la carga pendiente.":"Guardado pendiente. El reintento comprueba primero si la foto ya se subió."}</p>}
    {!other && !reference?.cleanupId && (!combined || !preview) && (preview || reference) && <Button className="w-full" onClick={save} disabled={isBusy || Boolean(preview && !approved)} aria-busy={pending==="save"}>
      {pending==="save"?"Guardando…":reference?"Reintentar guardado":"Guardar foto"}
    </Button>}
    {reference && !pending && <Button variant="secondary" disabled={isBusy} onClick={discard}>Descartar carga pendiente</Button>}
    {preview && !reference && <button className="min-h-11 text-sm underline" type="button" disabled={isBusy} onClick={()=>{
      if(fileInput.current) fileInput.current.value="";
      selectPhoto();
    }}>Cancelar selección</button>}
    {currentPath && !combined && !reference && !preview && <button type="button" className="min-h-12 text-sm text-brand-danger underline" disabled={isBusy}
      onClick={()=>{if(window.confirm(fallback?"¿Quitar la foto y volver a la imagen referencial?":"¿Quitar la foto de la carta?")) void run("detach",()=>onAssociate(null));}}>Quitar foto</button>}
  </section>;
}
