"use client";

import { useState } from "react";

import { CheckoutConfigEditor } from "./checkout-config-editor";
import { saveCheckoutConfigAction } from "../server/actions";
import type { CheckoutPanelProps, CheckoutSelection } from "../types/config";
import { Button } from "@/components/ui/button";
import { CheckboxField } from "@/components/ui/checkbox-field";
import { FormFeedback } from "@/components/ui/form-feedback";
import { useCatalogOperation } from "@/features/catalog-admin/hooks/use-catalog-operation";
import { formatPen } from "@/lib/money/utils";

export function CheckoutConfigPanel({ config, actorUserId, locked, onOpen, onReload }: CheckoutPanelProps) {
  const [selection, select] = useState<CheckoutSelection | null>(null);
  const [showDeleted, setShowDeleted] = useState(false);
  const [busy, setBusy] = useState(false);
  function choose(value:CheckoutSelection|null) {
    select(value); onOpen(!!value);
  }
  async function reload() {
    await onReload(); choose(null);
  }
  const work=useCatalogOperation(actorUserId,reload,value=>{setBusy(value);onOpen(value);},saveCheckoutConfigAction);
  const disabled=locked || busy || !work.ready;
  const zones=config.deliveryZones.filter(row=>showDeleted || !row.deleted_at);
  async function toggle(row:typeof zones[number]) {
    if(!window.confirm((row.enabled?"¿Pausar":"¿Activar")+" la zona "+row.name+" en los pedidos?")) return;
    const {name,coverage,fee_cents,minimum_subtotal_cents,verified}=row;
    await work.run("save",{entityType:"delivery_zone",entityId:row.id,expectedRevision:row.revision,
      configRevision:config.revision,operationId:crypto.randomUUID(),
      patch:{name,coverage,fee_cents,minimum_subtotal_cents,verified,enabled:!row.enabled}});
  }
  return <section aria-label="Zonas del pedido" className="space-y-3">
    {selection ? <CheckoutConfigEditor selection={selection} configRevision={config.revision} actorUserId={actorUserId}
      onSaved={reload} onBusyChange={setBusy} onClose={()=>choose(null)}/> : <>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-brand text-2xl text-brand-action">Zonas de delivery</h2>
        <Button disabled={disabled} onClick={()=>choose({entityType:"delivery_zone",entityId:crypto.randomUUID(),creating:true,row:{}})}>Crear zona</Button>
      </div>
      <FormFeedback error={work.error} message={work.message}/>
      {work.journal && <Button disabled={disabled} onClick={work.check}>Comprobar resultado</Button>}
      {!zones.length && <p>Sin zonas visibles. Coordina la cobertura y el envío por WhatsApp.</p>}
      <ul className="space-y-2">{zones.map(row=>{
        const state=row.deleted_at?"retirada":!row.verified?"pendiente":!row.enabled?"pausada":row.coverage==="excluded"?"no atendida":"confirmada";
        return <li key={row.id} className="rounded-card border border-brand-border bg-brand-surface p-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <strong className="wrap-anywhere">{row.name}</strong>
            <span className="rounded-field bg-brand-subtle px-2 py-1 text-sm font-semibold capitalize">{state}</span>
          </div>
          {row.coverage==="allowed" && <p className="my-2 text-sm">Envío {row.fee_cents===null?"por confirmar":formatPen(row.fee_cents)} · Mínimo {row.minimum_subtotal_cents===null?"por confirmar":formatPen(row.minimum_subtotal_cents)}</p>}
          <div className="flex flex-wrap gap-2">
            <Button className="grow" aria-label={(row.deleted_at?"Revisar ":"Editar ")+row.name+" · "+state} disabled={disabled} onClick={()=>choose({entityType:"delivery_zone",entityId:row.id,row,creating:false})}>{row.deleted_at?"Revisar":"Editar"}</Button>
            {!row.deleted_at && row.verified && row.coverage==="allowed" && <Button className="grow" variant="secondary" disabled={disabled} onClick={()=>toggle(row)}>{row.enabled?"Pausar":"Activar"}</Button>}
          </div>
        </li>;
      })}</ul>
      <CheckboxField id="checkout-deleted" label="Mostrar condiciones retiradas" checked={showDeleted} disabled={disabled} onChange={e=>setShowDeleted(e.target.checked)}/>
    </>}
  </section>;
}
