import { useRef, useState } from "react";

import { useCatalogOperation } from "../hooks/use-catalog-operation";
import { priceOf } from "../services/workspace";
import type { BulkProps, Product } from "../types/catalog-admin";
import { Button } from "@/components/ui/button";
import { FormFeedback } from "@/components/ui/form-feedback";
import { TextField } from "@/components/ui/text-field";
import { formatPen, parseSolesToCents } from "@/lib/money/utils";

export function BulkEditor({ catalog, items, disabled, actor, saved, busy, mode, close, dirty }: BulkProps) {
  const work = useCatalogOperation(actor, saved, busy);
  const [order, setOrder] = useState(items);
  const [prices, setPrices] = useState<Record<string,string>>({});
  const [error, setError] = useState("");
  const drag = useRef<number | null>(null);
  const sorting = mode === "orden";
  const availability = mode === "estado";
  const locked = disabled || work.pending || !work.ready;
  function move(from: number, to: number) {
    if (locked || from === to || to < 0 || to >= order.length) return;
    const copy = [...order];
    copy.splice(to,0,...copy.splice(from,1));
    dirty(true); setOrder(copy);
  }
  function amount(item: Product) {
    const current = priceOf(catalog,item.id);
    return prices[item.id] ?? (current ? (current/100).toFixed(2) : "");
  }
  function update() {
    const first = order[0];
    if (availability) return work.run("save", { entityType:"catalog_item", entityId:first.id, expectedRevision:first.revision,
      patch:{ availability:first.availability === "available" ? "sold_out" : "available" }, operationId:crypto.randomUUID() });
    try {
      const changes = order.map((item, index) => {
        const key = { id:item.id, revision:item.revision };
        if (sorting) return { ...key, sort_order:index };
        if (prices[item.id] === undefined) return null;
        const cents = parseSolesToCents(amount(item).trim().replace(",","."));
        if (!Number.isInteger(cents) || cents < 1 || cents > 2147483647) throw Error();
        return { ...key, price_cents:cents };
      }).filter(change => change !== null);
      if (!changes.length) return setError("Escribe al menos un precio nuevo.");
      if (changes.length > 100) return setError("Selecciona hasta 100 productos por operación.");
      if (!window.confirm(sorting ? "¿Guardar el nuevo orden de la categoría?" : "¿Confirmas el precio web de " + changes.length + " producto(s) para las modalidades online vigentes?")) return;
      setError("");
      return work.run("save", { entityType:"catalog_item", entityId:changes[0].id, expectedRevision:changes[0].revision,
        patch:{web_changes:changes}, operationId:crypto.randomUUID() });
    } catch { setError("Usa un importe positivo con un máximo de dos decimales."); }
  }
  const action = order[0].availability === "available" ? "Marcar agotado" : "Marcar disponible";
  return <section aria-label="Cambios de carta" className="space-y-4 rounded-card border border-brand-border p-4">
    <h2 className="text-xl font-bold">{availability ? action : sorting ? "Ordenar productos" : "Precio web en soles"}</h2>
    <FormFeedback error={work.error} message={work.message} />
    {work.journal && <Button disabled={locked} onClick={work.check}>Comprobar resultado</Button>}
    {error && <p role="alert" className="text-brand-danger">{error}</p>}
    {!availability && <p className="text-sm text-brand-muted">{sorting ? "Arrastra el asa o usa las flechas para ordenar esta categoría." :
      "Solo se guardan los importes editados. Se unifican entrega y recojo donde existan. Sin precio online se crea el de entrega. Mesa se conserva."}</p>}
    {order.map((item,index) => <div key={item.id} data-position={index} className="flex flex-wrap items-center justify-between gap-2 border-b border-brand-border pb-3">
      <div className="min-w-0 flex-1 basis-32 wrap-anywhere"><strong>{item.name}</strong><p className="text-sm text-brand-muted">{item.portion_label}</p></div>
      {sorting && <div className="flex gap-1">
        <button type="button" disabled={locked} onClick={event=>{if (event.detail===0 && index>0) move(index,0);}} aria-label={"Llevar al inicio o arrastrar " + item.name} className="size-12 touch-none cursor-grab rounded-field bg-brand-subtle text-xl"
          onPointerDown={e=>{drag.current=index; e.currentTarget.setPointerCapture(e.pointerId);}}
          onPointerCancel={()=>{drag.current=null;}}
          onPointerUp={e=>{
            const target=document.elementFromPoint(e.clientX,e.clientY)?.closest<HTMLElement>("[data-position]");
            if (target && drag.current!==null) move(drag.current,Number(target.dataset.position));
            drag.current=null;
          }}>⠿</button>
        {[-1,1].map(step=><Button key={step} variant="secondary" disabled={locked || !order[index+step]} onClick={()=>move(index,index+step)}
          aria-label={(step===1?"Bajar ":"Subir ")+item.name}>{step===1?"↓":"↑"}</Button>)}
      </div>}
      {!sorting && !availability && <div className="w-32"><TextField id={"web-"+item.id} label={priceOf(catalog,item.id) ? formatPen(priceOf(catalog,item.id) ?? 0) : "Sin confirmar"}
        aria-label={"Precio web de "+item.name+" "+(item.portion_label ?? "")} inputMode="decimal" value={amount(item)} disabled={locked}
        onChange={event=>{dirty(true); setPrices({...prices,[item.id]:event.target.value});}} /></div>}
    </div>)}
    <div className="sticky bottom-0 flex flex-wrap gap-2 bg-brand-surface py-2">
      <Button disabled={locked} onClick={update}>{work.pending ? "Guardando…" : availability ? action : sorting ? "Guardar orden" : "Confirmar precios"}</Button>
      <Button variant="secondary" disabled={locked || Boolean(work.journal)} onClick={close}>Cancelar</Button>
    </div>
  </section>;
}
