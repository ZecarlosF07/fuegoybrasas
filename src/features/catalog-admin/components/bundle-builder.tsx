import { useState } from "react";

import { ItemPhoto } from "./item-photo";
import { changeCount, parsePart, parts } from "../services/composition";
import { priceOf } from "../services/workspace";
import type { BundleProps } from "../types/catalog-admin";
import { TextField } from "@/components/ui/text-field";
import { formatPen } from "@/lib/money/utils";
import { normalizeSearch } from "@/lib/search/normalize";

const step="size-12 shrink-0 rounded-button border border-brand-control-border text-xl font-bold disabled:opacity-50";
export function BundleBuilder({catalog,id,lines,onChange,disabled}:BundleProps) {
  const [extras,toggle]=useState(false);
  const [query,search]=useState("");
  const [error,report]=useState("");
  const products=parts(catalog,id);
  const visible=products.filter(p=>p.extra===extras && normalizeSearch(p.label).includes(normalizeSearch(query)));
  const choices=lines.map(parsePart);
  const amounts=choices.map(part=>{
    const matches=products.filter(product=>product.label===part.label);
    return matches.length===1 && matches[0].price ? matches[0].price*part.count : null;
  });
  const total=amounts.length && !amounts.includes(null) ? amounts.reduce<number>((sum,v)=>sum+(v ?? 0),0) : null;
  const current=priceOf(catalog,id);
  function change(label:string,delta:number,index?:number) {
    const next=changeCount(lines,label,delta,index);
    if (next.length>12) return report("Máximo 12 componentes. Puedes ajustar sus cantidades.");
    if (next.some(line=>line.length>120)) return report("El nombre y la porción son demasiado largos. Abre Datos para abreviarlos.");
    report("");
    onChange(next);
  }
  return <fieldset disabled={disabled} className="min-w-0 space-y-3">
    <legend className="text-xl font-bold">Arma tu promoción</legend>
    <p className="text-sm text-brand-muted">Elige al menos un plato y añade extras si quieres. Los nombres y cantidades quedan fijos al guardar.</p>
    <div className="space-y-2 rounded-card bg-brand-subtle p-3">
      <strong>Contenido · {lines.length}/12</strong>
      {!lines.length && <p>Elige abajo el primer plato.</p>}
      {choices.map(({label,count},i)=><div key={i} className="flex flex-wrap items-center gap-1">
        <span className="min-w-0 flex-1 basis-24 text-sm wrap-anywhere">{label}</span>
        <button type="button" className={step} aria-label={"Quitar una unidad de "+label} onClick={()=>change(label,-1,i)}>−</button>
        <strong className="min-w-6 text-center">{count}</strong>
        <button type="button" disabled={count>=99} className={step} aria-label={"Sumar una unidad de "+label} onClick={()=>change(label,1,i)}>+</button>
      </div>)}
      <p className="text-sm font-bold text-brand-action" aria-live="polite">{total ? "Por separado: "+formatPen(total) : "Total por separado sin confirmar"}</p>
      <p className="text-sm">{current ? "Precio de la promoción: "+formatPen(current) : "Guarda la ficha y define su precio en Precios."}</p>
    </div>
    {error && <p role="alert" className="text-brand-danger">{error}</p>}
    <div className="grid grid-cols-2 gap-2">
      {["Platos","Adicionales"].map((label,i)=><button key={label} type="button" aria-pressed={extras===Boolean(i)}
        className="min-h-12 rounded-button border border-brand-control-border font-bold aria-pressed:bg-brand-action aria-pressed:text-brand-surface"
        onClick={()=>{toggle(Boolean(i));search("");}}>{label}</button>)}
    </div>
    <TextField id="buscar-componente" label="Buscar en la carta" value={query} onKeyDown={e=>{if(e.key==='Enter') e.preventDefault();}} onChange={e=>search(e.target.value)} />
    <div className="max-h-64 space-y-2 overflow-y-auto p-1">
      {visible.map(({item,label,price})=><button type="button" key={item.id} aria-label={"Añadir "+label}
        className="flex min-h-14 w-full items-center gap-2 rounded-field border border-brand-border p-2 text-left hover:bg-brand-subtle"
        disabled={choices.some(part=>part.label===label && part.count>=99)} onClick={()=>change(label,1)}>
        <span className="relative size-12 shrink-0"><ItemPhoto small path={item.image_path} slug={item.slug}/></span>
        <span className="min-w-0 flex-1 text-sm wrap-anywhere">{label}<strong className="block text-brand-action">{price ? formatPen(price) : "Precio pendiente"}</strong></span>
        <span className="grid size-8 shrink-0 place-items-center rounded-full bg-brand-primary font-bold text-brand-on-primary">+</span>
      </button>)}
      {!visible.length && <p className="text-sm text-brand-muted">{extras?"No hay extras disponibles con este filtro. Crea y publica uno desde Adicionales.":"No hay platos disponibles con este filtro."}</p>}
    </div>
  </fieldset>;
}
