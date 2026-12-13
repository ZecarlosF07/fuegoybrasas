"use client";

import { useRef } from "react";
import type { FormEvent } from "react";

import { BundleBuilder } from "./bundle-builder";
import { ItemPreview } from "./item-preview";
import { useItemDraft } from "../hooks/use-item-draft";
import { parsePart, parts } from "../services/composition";
import { isExtra } from "../services/workspace";
import type { ItemTab } from "../types/catalog-admin";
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

export function EntityEditor(props: EntityEditorProps) {
  const { selection, catalog, actorUserId, onSaved, onBusyChange, tab, switchTab } = props;
  const { form,notice,draft,capture,clear } = useItemDraft(props);
  const { entityType, entityId, row, creating } = selection;
  const item = entityType==="catalog_item" && !row.deleted_at;
  const tabs: ItemTab[] = ["Datos","Publicación","Vista previa"];
  if (!creating) tabs.splice(1,0,"Precios","Opciones","Foto");
  if (item && draft.kind==="promotion") tabs.splice(1,0,"Composición");
  if (row.kind==="promotion" && !creating) tabs.push("Promoción");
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
    if (work.pending || !work.ready) return;
    let patch: Record<string, unknown>;
    try { patch = entityFormPatch(entityType, new FormData(event.currentTarget), row, creating); }
    catch { work.setError({ code: "VALIDATION_ERROR", message: "Revisa los importes: usa soles con hasta dos decimales.", fieldErrors: { price_cents: ["Importe inválido."] } }); return; }
    if (entityType==="catalog_price" && (patch.mode ?? row.mode)!=="dine_in" && patch.verified) {
      const mismatch = catalog.prices.some(p=>p.item_id===row.item_id && p.id!==row.id && !p.deleted_at && p.verified &&
        p.mode!=="dine_in" && p.price_cents!==(patch.price_cents ?? row.price_cents));
      if (mismatch) { work.setError({code:"VALIDATION_ERROR",message:"Los precios online deben coincidir. Vuelve al producto y usa Cambiar precio web."}); return; }
    }
    if (item && draft.kind==="promotion" && (creating || patch.inclusions || row.kind!=="promotion" || !lines.length && draft.publication_status==="published") &&
      !parts(catalog,entityId).some(product=>!product.extra && lines.some(line=>parsePart(line).label===product.label))) {
      switchTab("Composición");
      work.setError({code:"VALIDATION_ERROR",message:"Elige al menos un plato disponible de la carta."}); return;
    }
    if (creating && tab==="Composición") { switchTab("Datos"); work.setError(null); return; }
    const parsed = (creating ? createSchemas[entityType] : patchSchemas[entityType]).safeParse(patch);
    if (!parsed.success) {
      if (item) switchTab("Datos");
      const fields = Object.fromEntries(parsed.error.issues.map((issue) => [issue.path.join("."), [issue.message]]));
      work.setError({ code: "VALIDATION_ERROR", message: "Revisa los campos indicados.", fieldErrors: fields }); return;
    }
    if (!Object.keys(parsed.data).length) { work.setError({ code: "VALIDATION_ERROR", message: "No hay cambios para guardar." }); return; }
    await work.run("save", { entityType, entityId, expectedRevision: row.revision, patch: parsed.data, operationId: crypto.randomUUID() });
  }
  async function conserve() {
    if (notice && !window.confirm("¿Retirar el registro y descartar los cambios locales?")) return;
    const justification = reason.current?.value.trim() ?? "";
    if (justification.length < 10 || justification.length > 500) { work.setError({ code: "VALIDATION_ERROR", message: "Escribe un motivo de 10 a 500 caracteres.", fieldErrors: { reason: ["Explica el motivo de esta acción."] } }); return; }
    await work.run(row.deleted_at ? "restore" : "delete", { entityType, entityId, expectedRevision: row.revision, reason: justification, operationId: crypto.randomUUID() });
  }
  async function associate(imagePath: string | null) {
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
  return <section aria-label="Editor de carta" className="min-w-0 space-y-3 rounded-card border border-brand-border bg-brand-surface p-4 md:p-6">
    <div><h2 className="text-2xl font-bold">{creating ? "Crear" : "Editar"} {item && draft.kind==="promotion" ? "promoción" : item && isExtra(catalog,draft) ? "adicional" : ENTITY_LABELS[entityType].toLowerCase()}</h2><p className="mt-2 font-semibold">{String(row.name ?? row.label ?? row.mode ?? "")}</p><p className="mt-2 text-brand-muted">{creating ? "Registro nuevo: comienza sin publicación automática." : `Versión ${row.revision}. ${row.deleted_at ? "Retirado" : "Vigente"}.`}</p></div>
    {item && <div role="group" aria-label="Secciones del producto" className="flex flex-wrap gap-1">
      {tabs.map(label=><button key={label} type="button" disabled={work.pending} aria-pressed={tab===label} onClick={()=>switchTab(label)}
        className="min-h-12 grow rounded-button border border-brand-control-border px-2 text-sm font-bold aria-pressed:border-brand-action aria-pressed:bg-brand-action aria-pressed:text-brand-surface">{label}</button>)}
    </div>}
    {notice && <p className="text-sm text-brand-muted">{notice}</p>}
    {item && tab==="Vista previa" && <ItemPreview row={draft} catalog={catalog} id={entityId}/>}
    <FormFeedback error={work.error} message={work.message} />
    {work.journal && <div className="space-y-3 rounded-field border border-brand-control-border p-4"><p>Operación pendiente: <span className="break-all">{work.journal.operationId}</span>. Comprueba su resultado antes de iniciar otra.</p><Button onClick={work.check} disabled={work.pending} aria-busy={work.pending}>{work.pending ? "Comprobando operación…" : "Comprobar resultado"}</Button></div>}
    {item && tab==="Publicación" && issues.length > 0 && <details><summary className="min-h-12 cursor-pointer py-3 font-semibold">Requisitos pendientes para publicar</summary><ul className="list-inside list-disc space-y-2 text-brand-muted">{issues.map((issue) => <li key={issue}>{issue}</li>)}</ul></details>}
    {!row.deleted_at && <form hidden={item && !["Datos","Publicación","Composición"].includes(tab)} method="post" ref={form} onSubmit={submit} onChange={invalidateContent} noValidate className="space-y-6">
      <div hidden={item && tab!=="Datos"}><EntityFields entityType={entityType} row={row} catalog={catalog} creating={creating} disabled={work.pending} errors={work.error?.fieldErrors} /></div>
      {item && <div hidden={tab!=="Publicación"}><EntityFields publication entityType={entityType} row={row} catalog={catalog} creating={creating} disabled={work.pending} errors={work.error?.fieldErrors} /></div>}
      {tab==="Composición" && <BundleBuilder catalog={catalog} id={entityId} lines={lines} onChange={compose} disabled={work.pending}/>}
      <SubmitButton pending={work.pending} label={work.journal?.kind === "save" ? "Reintentar el mismo guardado" : creating && tab==="Composición" ? "Continuar con los datos" : "Guardar cambios"} pendingLabel="Guardando cambios…" disabled={!work.ready || work.pending} />
    </form>}
    {!creating && item && tab==="Foto" && notice && <p>Guarda los datos del plato antes de cambiar su fotografía.</p>}
    {!creating && item && tab==="Foto" && !notice && <ImageEditor slug={String(row.slug)} itemId={entityId} actorUserId={actorUserId} currentPath={typeof row.image_path === "string" ? row.image_path : null} disabled={work.pending || Boolean(work.journal)} onAssociate={associate} onBusyChange={onBusyChange} />}
    {!creating && (!item || tab==="Publicación") && <div className="space-y-4 border-t border-brand-border pt-6">
      <h3 className="font-semibold">{row.deleted_at ? "Restaurar registro" : "Retirar registro"}</h3>
      <p className="text-brand-muted">{row.deleted_at ? "Se conserva la identidad y vuelve sin publicación ni verificación automática. Revisa también sus elementos relacionados." : "Se ocultará este registro. Los relacionados y el historial se conservan; el retiro puede bloquearse si deja un producto publicado incompleto."}</p>
      {row.delete_reason && <p className="break-words">Motivo del retiro: {row.delete_reason}</p>}
      <TextField ref={reason} id="reason" label="Motivo de la acción" maxLength={500} disabled={work.pending} error={work.error?.fieldErrors?.reason?.[0]} />
      <Button variant="secondary" onClick={conserve} disabled={work.pending || !work.ready} aria-busy={work.pending}>{work.pending ? "Aplicando acción…" : row.deleted_at ? "Confirmar restauración" : "Confirmar retiro"}</Button>
    </div>}
  </section>;
}
