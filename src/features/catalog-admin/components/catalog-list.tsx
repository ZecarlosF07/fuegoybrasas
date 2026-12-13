"use client";

import { useState } from "react";

import { ItemPhoto } from "./item-photo";
import { selectEntity } from "../services/selection";
import { priceOf } from "../services/workspace";
import type { CatalogListProps } from "../types/catalog-admin";
import { Button } from "@/components/ui/button";
import { CheckboxField } from "@/components/ui/checkbox-field";
import { SelectField } from "@/components/ui/select-field";
import { TextField } from "@/components/ui/text-field";
import { formatPen } from "@/lib/money/utils";
import { normalizeSearch } from "@/lib/search/normalize";

export function CatalogList({ catalog, items, showHistory, section, compact, disabled, showDeleted, onSelect, duplicate, tools }: CatalogListProps) {
  const [query, setQuery] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const categories = catalog.categories.filter(entry => showDeleted || !entry.deleted_at);
  const search = normalizeSearch(query);
  const results = items.filter(entry => (!categoryId || entry.category_id === categoryId) &&
    normalizeSearch([entry.name,entry.portion_label,entry.source_ref].join(" ")).includes(search));
  const editable = results.filter(item=>!item.deleted_at && item.source_ref !== "C01");
  const categoryOnly = section === "categorias";
  const sortable = ["productos","adicionales","promociones"].includes(section) && !search && categoryId && !showDeleted && results.length > 1;
  return <section className="min-w-0 space-y-4" aria-label="Registros de la carta">
    {categoryOnly && <details open><summary className="min-h-12 cursor-pointer py-3 font-semibold">Editar categorías</summary>
      <ul className="flex flex-wrap gap-3">{categories.map(entry=><li key={entry.id}>
        <Button variant="secondary" disabled={disabled} onClick={()=>onSelect(selectEntity("category",entry))}>
          {entry.name} · {entry.deleted_at ? "Retirada" : entry.active ? "Activa" : "Inactiva"}
        </Button></li>)}</ul>
    </details>}
    {!categoryOnly && <>
      <div className={compact ? "space-y-2" : "grid grid-cols-2 gap-2"}>
        <TextField id="catalog-search" label="Buscar producto" placeholder="Nombre, porción o código" value={query} onChange={event=>setQuery(event.target.value)} />
        <SelectField id="category-filter" label="Categoría" aria-label="Filtrar por categoría" value={categoryId} onChange={event=>setCategoryId(event.target.value)}>
          <option value="">Todas</option>{categories.filter(c=>items.some(item=>item.category_id===c.id)).map(entry=><option key={entry.id} value={entry.id}>{entry.name}</option>)}
        </SelectField>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <p className="mr-auto text-sm text-brand-muted">{results.length} {results.length===1?"producto":"productos"}</p>
        {!compact && editable.length>0 && <Button className="max-sm:px-3" variant="secondary" disabled={disabled} onClick={()=>tools("precios",editable)}>Editar precios</Button>}
        {!compact && sortable && <Button variant="secondary" disabled={disabled} onClick={()=>tools("orden",results)}>Ordenar productos</Button>}
      </div>
      {!compact && section==="productos" && !categoryId && <p className="text-sm text-brand-muted">Filtra por categoría para ordenar los platos.</p>}
      <ul className={compact ? "space-y-3" : "grid gap-3 xl:grid-cols-2"}>{results.map(entry=>{
        const price = priceOf(catalog,entry.id);
        const sold = entry.availability === "sold_out";
        const state = entry.deleted_at ? "Retirado" : entry.publication_status==="published" ? "Publicado" : entry.publication_status==="archived" ? "Archivado" : "Borrador";
        return <li key={entry.id} className="min-w-0 space-y-3 rounded-card border border-brand-border bg-brand-surface p-3">
          <div className="flex flex-wrap items-center gap-3">
            <div className="relative size-16 shrink-0"><ItemPhoto small path={entry.image_path} slug={entry.slug} /></div>
            <div className="min-w-0 flex-1 basis-28 wrap-anywhere">
              <p className="font-bold">{entry.name}</p>
              <p id={"catalog-row-"+entry.id} className="text-sm text-brand-muted">{[entry.portion_label,categories.find(c=>c.id===entry.category_id)?.name,state].filter(Boolean).join(" · ")}</p>
              <p className={sold?"font-semibold text-brand-danger":"font-semibold text-brand-success"}>{sold?"Agotado":"Disponible"}</p>
            </div>
            <strong className="tabular-nums text-brand-action">{price ? formatPen(price) : "Sin precio web"}</strong>
          </div>
          <div className="grid grid-cols-2 gap-2 text-sm sm:flex sm:flex-wrap sm:[&>button]:px-3">
            <Button disabled={disabled} aria-label={"Editar "+entry.name} aria-describedby={"catalog-row-"+entry.id} onClick={()=>onSelect(selectEntity("catalog_item",entry))}>Editar</Button>
            {!compact && !entry.deleted_at && <>
              <Button variant="secondary" disabled={disabled} onClick={()=>tools("estado",[entry])}>{sold?"Habilitar":"Agotar"}</Button>
              {entry.source_ref!=="C01" && <Button variant="secondary" disabled={disabled} onClick={()=>tools("precios",[entry])}>Precio</Button>}
              {entry.source_ref!=="C01" && entry.source_ref!=="P05" && <Button variant="secondary" disabled={disabled} onClick={()=>duplicate(entry)}>Duplicar</Button>}
            </>}
          </div>
        </li>;
      })}</ul>
      {!results.length && <p>{section==="adicionales"?"Sin adicionales en esta selección.":"No hay productos con estos filtros."}</p>}
    </>}
    <CheckboxField id="show-deleted" label="Mostrar registros retirados" checked={showDeleted} onChange={event=>showHistory(event.target.checked)} />
  </section>;
}
