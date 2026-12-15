"use client";

import { useState } from "react";

import { CreditForm } from "./credit-form";
import { IncidentForm } from "./incident-form";
import { RedeemForm } from "./redeem-form";
import { LOYALTY_EVENT_LABELS } from "../constants";
import { useLoyaltyOperation } from "../hooks/use-loyalty-operation";
import { getStaffCustomerAction } from "../server/actions";
import type { StaffCardProps } from "../types/loyalty";
import { Button } from "@/components/ui/button";
import { FormFeedback } from "@/components/ui/form-feedback";

export function StaffCardView({ initial, actorUserId }: StaffCardProps) {
  const [action,choose]=useState("credit");
  const [card, setCard] = useState(initial);
  const [refreshing, setRefreshing] = useState(false);
  async function reload() {
    setRefreshing(true);
    try {
      const result = await getStaffCustomerAction(card.customerId);
      if (!result.ok) throw new Error("No se pudo actualizar la ficha.");
      setCard(result.data); choose("credit");
    } finally { setRefreshing(false); }
  }
  const operation = useLoyaltyOperation(actorUserId, reload);
  const current=operation.journal?.kind ?? action;
  const disabled=refreshing || operation.pending || Boolean(operation.journal);
  const rewards=card.availableRewards;
  const style="min-h-12 grow rounded-button border border-brand-control-border px-3 text-sm font-bold aria-pressed:bg-brand-action aria-pressed:text-brand-surface";
  return <div className="mx-auto max-w-2xl space-y-3">
    <h1 className="sr-only">Atender tarjeta</h1>
    <section aria-label="Progreso y premios de la tarjeta" className="space-y-3 rounded-card border border-brand-border bg-brand-surface p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="min-w-0 wrap-anywhere"><h2 className="font-brand text-2xl text-brand-action">{card.displayName}</h2>
          <p className="text-sm">{card.phone ?? "Teléfono pendiente de revisión"}</p></div>
        <button type="button" className="min-h-12 font-semibold text-brand-action underline" disabled={disabled} onClick={operation.refresh}>{refreshing?"Actualizando…":"Actualizar"}</button>
      </div>
      <p className="text-sm text-brand-muted">Confirma la identidad y los últimos movimientos con el cliente.</p>
      <p className="font-bold">{card.progress} de {card.target} sellos</p>
      <ol aria-label="Progreso de sellos" className="flex gap-1">{Array.from({length:card.target},(_,i)=>
        <li key={i} aria-label={"Sello "+(i+1)+(i<card.progress?" registrado":" pendiente")} className={"grid aspect-square min-w-0 flex-1 place-items-center rounded-full text-xs font-bold "+(i<card.progress?"bg-brand-primary text-brand-on-primary":"border border-brand-control-border bg-brand-subtle")}>{i<card.progress?"✓":i+1}</li>)}</ol>
      <h3 className="font-semibold">Premios disponibles · {rewards.length}</h3>
      {!!rewards.length && <p className="rounded-field bg-brand-subtle p-2 text-sm font-bold">{rewards[0].name} · {rewards[0].contents.join(" · ")}</p>}
      {!card.programEnabled && <p role="status">El programa está pausado. Conservas tu progreso y premios; por ahora no se registran sellos ni canjes.</p>}
      {card.cardStatus==="suspended" && <p role="status">Tu tarjeta está suspendida. Consulta al responsable para revisar su estado.</p>}
    <details><summary className="min-h-12 cursor-pointer rounded-field py-3 font-semibold text-brand-action focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-action">Últimos movimientos</summary>
      <ul className="space-y-3 pt-4">{card.recentEvents.map((event, index) => <li key={index}>{LOYALTY_EVENT_LABELS[event.type]} · {new Intl.DateTimeFormat("es-PE", { dateStyle: "short", timeZone: "America/Lima" }).format(new Date(event.date))}</li>)}</ul>
      {card.recentEvents.length === 0 && <p>Aún no hay movimientos.</p>}
    </details>
    </section>
    <FormFeedback error={operation.error} message={operation.message} />
    {operation.journal && <div className="space-y-2 rounded-card bg-brand-subtle p-3">
      <p>Hay una operación pendiente. Comprueba el resultado antes de repetirla.</p>
      <Button disabled={operation.pending || refreshing} onClick={operation.check}>{operation.pending?"Comprobando…":"Comprobar resultado"}</Button>
    </div>}
    <div role="group" aria-label="Acciones de la tarjeta" className="flex flex-wrap gap-2">
      <button type="button" className={style} aria-pressed={current==="credit"} disabled={disabled} onClick={()=>choose("credit")}>Sumar sello</button>
      {!!rewards.length && <button type="button" className={style} aria-pressed={current==="redeem"} disabled={disabled} onClick={()=>choose("redeem")}>Canjear premio</button>}
      <button type="button" className={style} aria-pressed={current==="incident"} disabled={disabled} onClick={()=>choose("incident")}>Reportar problema</button>
    </div>
    {current==="credit" && <CreditForm key={card.cardRevision} card={card} operation={operation}/>}
    {current==="redeem" && <RedeemForm key={card.cardRevision} card={card} operation={operation}/>}
    {current==="incident" && <IncidentForm key={card.openIncidents.length} card={card} operation={operation}/>}
    {card.openIncidents.length>0 && <p role="status">Incidencias abiertas: {card.openIncidents.length}. Su registro no corrige el saldo automáticamente.</p>}
  </div>;
}
