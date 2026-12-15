"use client";

import { useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";

import { Button } from "@/components/ui/button";
import { FormFeedback } from "@/components/ui/form-feedback";
import { useServerWork } from "@/components/ui/hooks/use-server-work";
import { SubmitButton } from "@/components/ui/submit-button";
import { ConfigFields } from "@/features/business-config/components/config-fields";
import { ScheduleEditor } from "@/features/business-config/components/schedule-editor";
import { getAdminConfigAction, updateBusinessConfigAction } from "@/features/business-config/server/actions";
import { configFormPatch } from "@/features/business-config/services/form";
import { clearConfigJournal, configFingerprint, readConfigJournal, writeConfigJournal } from "@/features/business-config/services/journal";
import type { BusinessConfig, ConfigFormProps } from "@/features/business-config/types/config";
import type { ConfigJournal, StaffMutation, StaffOperation } from "@/features/business-config/types/journal";
import { configChangeSchema } from "@/features/business-config/validation/schemas";
import { CheckoutConfigPanel } from "@/features/checkout-config/components/checkout-config-panel";
import { ProgramPanel } from "@/features/loyalty/components/program-panel";
import { getOperationAction } from "@/features/staff/server/actions";

export function ConfigForm({ initial, actorUserId, start, program }: ConfigFormProps) {
  const [section,select] = useState(start ?? "Local");
  const [zoneOpen,setZoneOpen]=useState(false);
  const [resetCount,reset]=useState(0);
  const [changed,setChanged] = useState(false);
  const [config, setConfig] = useState(initial);
  const [periods, setPeriods] = useState(initial.openingPeriods);
  const [journal, setJournal] = useState<ConfigJournal | null>(null);
  const [journalReady, setJournalReady] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const preparing = useRef(false);
  const [preparingSave, setPreparingSave] = useState(false);
  const saving = useServerWork<StaffMutation>();
  const checking = useServerWork<StaffOperation>();
  const loading = useServerWork<BusinessConfig>();
  const { setError } = saving;
  const pending = preparingSave || saving.pending || checking.pending || loading.pending;
  useEffect(() => {
    let active = true;
    queueMicrotask(() => {
      if (!active) return;
      try { setJournal(readConfigJournal(actorUserId)); setJournalReady(true); }
      catch { setError({ code: "SERVICE_UNAVAILABLE", message: "No pudimos leer el registro de operaciones. Habilita el almacenamiento de esta pestaña antes de guardar." }); }
    });
    return () => { active = false; };
  }, [actorUserId, setError]);
  async function reload() {
    const result = await loading.execute(getAdminConfigAction);
    if (!result?.ok) return false;
    saving.setError(null); checking.setError(null);
    reset(n=>n+1); setChanged(false); setConfig(result.data); setPeriods(result.data.openingPeriods);
    setMessage("Se cargó la versión actual. Revisa los datos antes de guardar.");
    return true;
  }
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (zoneOpen || pending || preparing.current || !journalReady) return;
    preparing.current = true;
    let patch;
    try { patch=configFormPatch(new FormData(event.currentTarget), periods, config); }
    catch {
      preparing.current=false; select("Pedidos");
      saving.setError({code:"VALIDATION_ERROR",message:"Revisa el cargo de recojo. Usa soles entre 0 y 1000 con hasta dos decimales."}); return;
    }
    const operationId = journal?.operationId ?? crypto.randomUUID();
    const expectedRevision = journal?.expectedRevision ?? config.revision;
    const parsed = configChangeSchema.safeParse({ patch, expectedRevision, operationId });
    if (!parsed.success) {
      preparing.current=false;
      const issue=parsed.error.issues[0];
      const field=issue?.path[1];
      select(field==="openingPeriods"?"Horarios":field==="pickupExtraCents"?"Pedidos":"Local");
      saving.setError({code:"VALIDATION_ERROR",message:issue?.message ?? "Revisa los datos."});
      return;
    }
    setPreparingSave(true);
    try {
      const fingerprint = await configFingerprint({ expectedRevision, patch: parsed.data.patch });
      if (journal && journal.fingerprint !== fingerprint) { saving.setError({ code: "IDEMPOTENCY_CONFLICT", message: "Hay una operación pendiente con otros datos. Comprueba su resultado antes de iniciar otra." }); return; }
      const record = journal ?? { actorUserId, operationId, expectedRevision, fingerprint, createdAt: Date.now() };
      writeConfigJournal(record); setJournal(record); setMessage(null);
      const result = await saving.execute(() => updateBusinessConfigAction(parsed.data));
      if (!result) return;
      if (result.ok) { setChanged(false); clearConfigJournal(); setJournal(null); setConfig({ ...config, ...parsed.data.patch, revision: result.data.revision }); setMessage("Configuración guardada."); return; }
      if (result.error.code !== "OPERATION_UNCERTAIN") { clearConfigJournal(); setJournal(null); }
    } catch { saving.setError({ code: "OPERATION_UNCERTAIN", message: "No pudimos comprobar el guardado o registrar su resultado. Conserva esta pantalla y consulta la operación." }); }
    finally { preparing.current = false; setPreparingSave(false); }
  }
  async function check() {
    if (!journal) return;
    const result = await checking.execute(() => getOperationAction(journal.operationId));
    if (!result?.ok) return;
    if (result.data.status === "not_found") { setMessage("La operación aún no está registrada. Conservamos su identificador: reintenta con los mismos datos; no inicies otra operación."); return; }
    try {
      clearConfigJournal(); setJournal(null);
      if (await reload()) setMessage("Se comprobó el guardado. Se muestra la versión actual para revisión.");
    }
    catch { checking.setError({ code: "SERVICE_UNAVAILABLE", message: "El resultado está registrado, pero no pudimos limpiar el registro local. Consulta al responsable." }); }
  }
  return <div className="max-w-3xl space-y-3">
    <nav aria-label="Secciones de configuración" className="grid grid-cols-4 gap-1 rounded-card bg-brand-subtle p-1">
      {["Local","Horarios","Pedidos","Tarjeta"].map(label=><button key={label} type="button" aria-pressed={label===section}
        className="min-h-12 rounded-button text-xs min-[370px]:text-sm sm:text-base font-bold aria-pressed:bg-brand-action aria-pressed:text-brand-surface" disabled={pending || zoneOpen}
        onClick={()=>{select(label);setMessage(null);}}>{label}</button>)}
    </nav>
    {changed && <p className="text-sm font-bold text-brand-action">Cambios sin guardar. {section==="Pedidos"?"Guarda la configuración antes de editar zonas.":"Guardar aplica los cambios de todas las secciones."}</p>}
    <FormFeedback error={saving.error ?? checking.error ?? loading.error} message={message} />
    {journal && <div className="space-y-4 rounded-card border border-brand-control-border bg-brand-surface p-4">
      <p>Hay un guardado pendiente de comprobación. Referencia <span className="break-all">{journal.operationId}</span>.</p>
      <Button disabled={pending} aria-busy={checking.pending} onClick={check}>{checking.pending ? "Comprobando resultado…" : "Comprobar resultado"}</Button>
    </div>}
    <form hidden={zoneOpen} method="post" onSubmit={submit} noValidate onChange={e=>{if(e.target instanceof Element && e.target.closest('dialog')) return;setChanged(true);setMessage(null);}} className="space-y-3 rounded-card border border-brand-border bg-brand-surface p-3 md:p-5">
      <div hidden={section!=="Horarios"}><ScheduleEditor periods={periods} disabled={pending} onChange={next=>{setPeriods(next);setChanged(true);setMessage(null);}} /></div>
      <ConfigFields section={section} key={config.revision+"-"+resetCount} config={config} disabled={pending} errors={saving.error?.fieldErrors} />
      <SubmitButton pending={saving.pending || preparingSave} label={journal ? "Reintentar el mismo guardado" : "Guardar configuración"} pendingLabel="Guardando configuración…" disabled={pending || !journalReady} />
    </form>
    <div hidden={section!=="Pedidos"}><CheckoutConfigPanel config={config} actorUserId={actorUserId} locked={changed || !!journal || pending}
      onOpen={setZoneOpen} onReload={async()=>{if(!await reload()) throw Error("No se pudieron actualizar las zonas.");setMessage("Zonas actualizadas.");}} /></div>
    <div hidden={section!=="Tarjeta"}>{program?<ProgramPanel {...program} enabled={config.loyaltyEnabled}/>:<p role="alert">No se pudo cargar el programa. Vuelve a intentar.</p>}</div>
    <Button variant="secondary" onClick={reload} disabled={pending || zoneOpen || journal !== null} aria-busy={loading.pending}>{loading.pending ? "Cargando versión actual…" : "Descartar cambios y cargar versión actual"}</Button>
  </div>;
}
