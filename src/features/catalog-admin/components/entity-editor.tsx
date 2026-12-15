"use client";

import { useRef, useState } from "react";
import type { FormEvent } from "react";

import { BundleBuilder } from "./bundle-builder";
import { ItemPreview } from "./item-preview";
import { RelatedRecords } from "./related-records";
import { useItemDraft } from "../hooks/use-item-draft";
import { parsePart, parts } from "../services/composition";
import { isExtra, priceOf } from "../services/workspace";
import { Button } from "@/components/ui/button";
import { FormFeedback } from "@/components/ui/form-feedback";
import { SubmitButton } from "@/components/ui/submit-button";
import { TextField } from "@/components/ui/text-field";
import { EntityFields } from "@/features/catalog-admin/components/entity-fields";
import { ImageEditor } from "@/features/catalog-admin/components/image-editor";
import { ENTITY_LABELS } from "@/features/catalog-admin/constants";
import { useCatalogOperation } from "@/features/catalog-admin/hooks/use-catalog-operation";
import { entityFormPatch } from "@/features/catalog-admin/services/fields";
import { publicationIssues } from "@/features/catalog-admin/services/publication";
import type { EntityEditorProps } from "@/features/catalog-admin/types/catalog-admin";
import { createSchemas, patchSchemas } from "@/features/catalog-admin/validation/schemas";
import { parseSolesToCents } from "@/lib/money/utils";

export function EntityEditor(props: EntityEditorProps) {
  const { selection, catalog, actorUserId, onSaved, onBusyChange, related } = props;
  const { form,notice,draft,capture,clear } = useItemDraft(props);
  const { entityType, entityId, row, creating } = selection;
  const item = entityType==="catalog_item" && !row.deleted_at;
  const currentPrice=priceOf(catalog,entityId);
  const original=currentPrice ? (currentPrice/100).toFixed(2) : "";
  const [amount,setAmount]=useState(original);
  const savePhoto=useRef<()=>Promise<void>>(null);
  const [chosen,setChosen]=useState(false);
  const editingPrice=amount!==original;
  const lines=Array.isArray(draft.inclusions) ? draft.inclusions : String(draft.inclusions ?? "").split("\n").map(line=>line.trim()).filter(Boolean);
  function compose(values:string[]) {
    const field=form.current?.elements.namedItem("inclusions");
    if (!(field instanceof HTMLTextAreaElement)) return;
    if (work.error?.code==="VALIDATION_ERROR") work.setError(null);
    field.value=values.join("\n");
    const verified=form.current?.elements.namedItem("content_verified");
    if (verified instanceof HTMLInputElement) verified.checked=false;
    capture("inclusions");
  }
  const work = useCatalogOperation(actorUserId, async message=>{clear(); await onSaved(message);}, onBusyChange);
  const reason = useRef<HTMLInputElement>(null);
  const issues = entityType === "catalog_item" ? publicationIssues({ ...row, id: entityId }, catalog) : [];
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (chosen) return savePhoto.current?.();
    await saveFields();
  }
  async function saveFields(imagePath?:string) {
    if (work.pending || !work.ready || !form.current || editingPrice) return;
    let patch: Record<string, unknown>;
    try { patch = entityFormPatch(entityType, new FormData(form.current), row, creating); }
    catch { work.setError({ code: "VALIDATION_ERROR", message: "Revisa los importes: usa soles con hasta dos decimales.", fieldErrors: { price_cents: ["Importe inválido."] } }); return; }
    if (entityType==="catalog_price" && (patch.mode ?? row.mode)!=="dine_in" && patch.verified) {
      const mismatch = catalog.prices.some(p=>p.item_id===row.item_id && p.id!==row.id && !p.deleted_at && p.verified &&
        p.mode!=="dine_in" && p.price_cents!==(patch.price_cents ?? row.price_cents));
      if (mismatch) { work.setError({code:"VALIDATION_ERROR",message:"Los precios online deben coincidir. Vuelve al producto y edita el precio web."}); return; }
    }
    if (item && draft.kind==="promotion" && (creating || patch.inclusions || row.kind!=="promotion" || !lines.length && draft.publication_status==="published") &&
      !parts(catalog,entityId).some(product=>!product.extra && lines.some(line=>parsePart(line).label===product.label))) {
      work.setError({code:"VALIDATION_ERROR",message:"Elige al menos un plato disponible de la carta."}); return;
    }
    if (imagePath) patch.image_path=imagePath;
    const parsed = (creating ? createSchemas[entityType] : patchSchemas[entityType]).safeParse(patch);
    if (!parsed.success) {
      const fields = Object.fromEntries(parsed.error.issues.map((issue) => [issue.path.join("."), [issue.message]]));
      work.setError({ code: "VALIDATION_ERROR", message: "Revisa los campos indicados.", fieldErrors: fields }); return;
    }
    if (!Object.keys(parsed.data).length) { work.setError({ code: "VALIDATION_ERROR", message: "No hay cambios para guardar." }); return; }
    await work.run("save", { entityType, entityId, expectedRevision: row.revision, patch: parsed.data, operationId: crypto.randomUUID() });
  }
  async function savePrice() {
    let cents:number;
    try {
      cents=parseSolesToCents(amount.trim().replace(",","."));
      if (!Number.isInteger(cents) || cents<1 || cents>2147483647) throw Error();
    } catch { work.setError({code:"VALIDATION_ERROR",message:"Ingresa un precio positivo con hasta dos decimales."}); return; }
    if (!window.confirm("¿Guardar S/ "+(cents/100).toFixed(2)+" para las modalidades web vigentes?")) return;
    const change={id:entityId,revision:row.revision,price_cents:cents};
    await work.run("save",{entityType:"catalog_item",entityId,expectedRevision:row.revision,patch:{web_changes:[change]},operationId:crypto.randomUUID()});
  }
  async function conserve() {
    if (notice && !window.confirm("¿Retirar el registro y descartar los cambios locales?")) return;
    const justification = reason.current?.value.trim() ?? "";
    if (justification.length < 10 || justification.length > 500) { work.setError({ code: "VALIDATION_ERROR", message: "Escribe un motivo de 10 a 500 caracteres.", fieldErrors: { reason: ["Explica el motivo de esta acción."] } }); return; }
    await work.run(row.deleted_at ? "restore" : "delete", { entityType, entityId, expectedRevision: row.revision, reason: justification, operationId: crypto.randomUUID() });
  }
  async function associate(imagePath: string | null) {
    if (notice && imagePath) return saveFields(imagePath);
    await work.run("save", { entityType, entityId, expectedRevision: row.revision, patch: { image_path: imagePath }, operationId: crypto.randomUUID() });
  }
  function invalidateContent(event: FormEvent<HTMLFormElement>) {
    if (!(event.target instanceof HTMLElement)) return;
    const field = event.target.getAttribute("name") ?? "";
    if (!field || field==='buscar-componente') return;
    const names = entityType === "catalog_item" ? ["category_id", "name", "kind", "portion_label", "inclusions", "description"] : entityType === "catalog_price" ? ["price_cents"] : entityType === "option_group" ? ["name", "min_choices", "max_choices"] : ["label", "extra_price_cents"];
    if (!names.includes(field)) { capture(field); return; }
    const checkbox = form.current?.elements.namedItem(entityType === "catalog_item" ? "content_verified" : "verified");
    if (checkbox instanceof HTMLInputElement) checkbox.checked = false;
    capture(field);
  }
  const title = item && draft.kind==="promotion" ? "promoción" : item && isExtra(catalog,draft) ? "adicional" : ENTITY_LABELS[entityType].toLowerCase();
  const fields={entityType,row,catalog,creating,disabled:work.pending || editingPrice,errors:work.error?.fieldErrors};
  return <section aria-label="Editor de carta" className="min-w-0 space-y-4 rounded-card border border-brand-border bg-brand-surface p-3 md:p-5">
    <header>
      <h2 className="font-brand text-2xl text-brand-action wrap-anywhere">{creating ? "Crear "+title : String(row.name || row.label || "Editar "+title)}</h2>
      <p className="text-sm text-brand-muted">{creating ? item ? "Guarda la ficha para añadir foto, precios y opciones." : "Registro nuevo" : `Versión ${row.revision} · ${row.deleted_at?"Retirado":"Vigente"}`}</p>
    </header>
    <FormFeedback error={work.error} message={work.message} />
    {work.journal && <div className="space-y-3 rounded-field border border-brand-control-border p-4"><p>Operación pendiente: <span className="break-all">{work.journal.operationId}</span>. Comprueba su resultado antes de iniciar otra.</p><Button onClick={work.check} disabled={work.pending} aria-busy={work.pending}>{work.pending ? "Comprobando operación…" : "Comprobar resultado"}</Button></div>}
    {!creating && item && <>
      <ImageEditor combined={Boolean(notice)} saveRef={savePhoto} onSelection={value=>{setChosen(value);props.dirty(value || Boolean(notice));}} slug={String(row.slug)} itemId={entityId} actorUserId={actorUserId} currentPath={typeof row.image_path === "string" ? row.image_path : null} disabled={editingPrice || work.pending || Boolean(work.journal)} onAssociate={associate} onBusyChange={onBusyChange} />
    </>}
    {!row.deleted_at && <form method="post" ref={form} onSubmit={submit} onChange={invalidateContent} noValidate className="space-y-4">
      {item && draft.kind==="promotion" && <BundleBuilder catalog={catalog} id={entityId} lines={lines} onChange={compose} disabled={work.pending || editingPrice}/>}
      {item && <h3 className="border-t border-brand-border pt-3 font-brand text-xl text-brand-action">Datos del producto</h3>}
      <EntityFields {...fields} />
      {item && <>
        <h3 className="border-t border-brand-border pt-3 font-brand text-xl text-brand-action">Publicación</h3>
        {issues.length>0 && <details><summary className="min-h-12 cursor-pointer py-3 font-semibold">Requisitos pendientes para publicar</summary><ul className="list-inside list-disc space-y-2 text-brand-muted">{issues.map(issue=><li key={issue}>{issue}</li>)}</ul></details>}
        <EntityFields {...fields} publication />
        <details><summary className="min-h-12 cursor-pointer py-3 font-semibold">Vista previa</summary>
          <ItemPreview row={draft} catalog={catalog} id={entityId}/>
        </details>
      </>}
      <div hidden={chosen && !notice} className={notice?"sticky bottom-0 z-10 bg-brand-surface py-2":""}>
        {notice && <p className="mb-1 text-sm text-brand-muted">{notice}</p>}
        <SubmitButton pending={work.pending} label={work.journal?.kind==="save"?"Reintentar el mismo guardado":chosen?"Guardar datos y foto":"Guardar cambios"} pendingLabel="Guardando cambios…" disabled={!work.ready || editingPrice || work.pending || Boolean(related?.disabled)} />
      </div>
    </form>}
    {item && related && <section className="space-y-2 border-t border-brand-border pt-3">
      <h3 className="font-brand text-xl text-brand-action">Precios</h3>
      {row.source_ref!=="C01" && <>
        <TextField id="product-web-price" label="Precio web en soles" inputMode="decimal" value={amount}
          disabled={related.disabled || chosen || Boolean(notice)} help="Actualiza entrega y recojo donde existan. Si falta el precio web, crea el de entrega."
          onChange={e=>{setAmount(e.target.value);props.dirty(e.target.value!==original);}} />
        {editingPrice && <div className="flex flex-wrap gap-2">
          <Button disabled={!work.ready || related.disabled} onClick={savePrice}>Guardar precio</Button>
          <Button variant="secondary" disabled={related.disabled || Boolean(work.journal)} onClick={()=>{setAmount(original);props.dirty(false);}}>Cancelar</Button>
        </div>}
      </>}
      {(notice || chosen) && <p className="text-sm">Guarda los cambios del producto para modificar precios y opciones.</p>}
    </section>}
    {related && <RelatedRecords {...related} disabled={related.disabled || chosen || editingPrice || Boolean(notice)} />}
    {!creating && <details open={Boolean(row.deleted_at)} className="space-y-4 border-t border-brand-border pt-3">
      <summary className="min-h-12 cursor-pointer py-3 font-semibold">{row.deleted_at ? "Restaurar registro" : "Retirar registro"}</summary>
      <p className="text-brand-muted">{row.deleted_at ? "Se conserva la identidad y vuelve sin publicación ni verificación automática. Revisa también sus elementos relacionados." : "Se ocultará este registro. Los relacionados y el historial se conservan; el retiro puede bloquearse si deja un producto publicado incompleto."}</p>
      {row.delete_reason && <p className="break-words">Motivo del retiro: {row.delete_reason}</p>}
      <TextField ref={reason} id="reason" label="Motivo de la acción" maxLength={500} disabled={work.pending} error={work.error?.fieldErrors?.reason?.[0]} />
      <Button variant="secondary" onClick={conserve} disabled={chosen || editingPrice || work.pending || !work.ready} aria-busy={work.pending}>{work.pending ? "Aplicando acción…" : row.deleted_at ? "Confirmar restauración" : "Confirmar retiro"}</Button>
    </details>}
  </section>;
}
