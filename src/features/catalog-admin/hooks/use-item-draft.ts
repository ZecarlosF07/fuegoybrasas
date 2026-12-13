import { useEffect, useRef, useState } from "react";

import { slugFor } from "../services/workspace";
import type { EntityEditorProps } from "../types/catalog-admin";

function restore(form: HTMLFormElement, data: Record<string,string>) {
  for (const input of form.querySelectorAll("input,textarea,select")) {
    if (!(input instanceof HTMLInputElement || input instanceof HTMLTextAreaElement || input instanceof HTMLSelectElement)) continue;
    if (input instanceof HTMLInputElement && input.type==="checkbox") input.checked=data[input.name]==="on";
    else if (typeof data[input.name]==="string") input.value=data[input.name];
  }
}

export function useItemDraft({actorUserId,selection,catalog,dirty}: EntityEditorProps) {
  const {entityType,entityId,creating,row}=selection;
  const form=useRef<HTMLFormElement>(null);
  const slugEdited=useRef(false);
  const [notice,setNotice]=useState("");
  const prefix="fyb.item."+actorUserId+".";
  const key=prefix+(creating ? "new."+String(row.slug || row.kind) : entityId+"."+row.revision);
  const [draft,setDraft]=useState(row);
  useEffect(()=>{
    if (entityType!=="catalog_item" || !form.current) return;
    try {
      const raw=sessionStorage.getItem(key);
      if (!raw) return;
      const data=JSON.parse(raw);
      restore(form.current,data);
      slugEdited.current=true;
      dirty(true);
      queueMicrotask(()=>{setDraft({...row,...data}); setNotice("Edición recuperada de esta pestaña. Revisa antes de guardar.");});
    } catch { queueMicrotask(()=>setNotice("No se pudo recuperar la edición local.")); }
  // La clave y la versión son fijas durante la vida del editor.
  },[entityType,key,row,dirty]);
  function capture(field:string) {
    if (!form.current) return;
    dirty(true);
    const slug=form.current.elements.namedItem("slug");
    const name=form.current.elements.namedItem("name");
    if (field==="slug") slugEdited.current=true;
    if (creating && field==="name" && !slugEdited.current && slug instanceof HTMLInputElement && name instanceof HTMLInputElement) {
      const taken=entityType==="category"?catalog.categories:catalog.items;
      slug.value=slugFor(name.value,taken.map(item=>item.slug));
    }
    if (entityType!=="catalog_item") return;
    const data=Object.fromEntries(new FormData(form.current));
    setDraft({...row,...data});
    try {
      sessionStorage.setItem(key,JSON.stringify(data));
      setNotice("Borrador en esta pestaña. Guarda para aplicar los cambios.");
    } catch { setNotice("No se pudo guardar el borrador local. Guarda antes de salir."); }
  }
  function clear() {
    if (entityType==="catalog_item") sessionStorage.removeItem(key);
    dirty(false);
  }
  return {form,notice,draft,capture,clear};
}
