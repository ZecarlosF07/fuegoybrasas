"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";

import { BulkEditor } from "./catalog-tools";
import { draftKey, duplicateRow, extraCategory, filtered, sections } from "../services/workspace";
import type { Product } from "../types/catalog-admin";
import { Button } from "@/components/ui/button";
import { FormFeedback } from "@/components/ui/form-feedback";
import type { OperationError } from "@/contracts/types/result";
import { CatalogList } from "@/features/catalog-admin/components/catalog-list";
import { EntityEditor } from "@/features/catalog-admin/components/entity-editor";
import { getAdminCatalogAction } from "@/features/catalog-admin/server/actions";
import { newEntityRow } from "@/features/catalog-admin/services/fields";
import { readCatalogJournal } from "@/features/catalog-admin/services/journal";
import { entityRows, selectEntity, selectionItem } from "@/features/catalog-admin/services/selection";
import type { AdminPanelProps, CatalogEntityType, EntitySelection } from "@/features/catalog-admin/types/catalog-admin";
import type { StaffConflict } from "@/features/staff/types/staff";



export function AdminCatalogPanel({ initial, actorUserId, section = "productos" }: AdminPanelProps) {
  const [catalog, setCatalog] = useState(initial);
  const [selection, setSelection] = useState<EntitySelection | null>(null);
  const [showDeleted, setShowDeleted] = useState(false);
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<OperationError<StaffConflict> | null>(null);
  const busy = useRef(false);
  const operationBusy = useRef(false);
  const records = useRef<HTMLDivElement>(null);
  const editor = useRef<HTMLElement>(null);
  const shouldFocusEditor = useRef(false);
  const [operating, setOperating] = useState(false);
  const photoShortcut = useRef(false);
  const [batch,setBatch] = useState<{mode:string; rows:Product[]} | null>(null);
  const [epoch, reset] = useState(0);
  const dirty = useRef(false);
  const mark = useCallback((value:boolean) => { dirty.current=value; },[]);
  const leave = useCallback(()=>{
    if (busy.current || operationBusy.current) return false;
    if (dirty.current && !window.confirm("Hay cambios sin guardar. ¿Salir de esta edición?")) return false;
    mark(false);
    return true;
  },[mark]);
  useEffect(()=>{
    function warn(e:BeforeUnloadEvent) {
      if (dirty.current || operationBusy.current) e.preventDefault();
    }
    function navigate(e:MouseEvent) {
      if (!(e.target instanceof Element) || !e.target.closest('a[href]:not([href^="#"])')) return;
      if (!leave()) { e.preventDefault(); e.stopPropagation(); }
    }
    window.addEventListener("beforeunload",warn);
    document.addEventListener("click",navigate,true);
    return ()=>{ window.removeEventListener("beforeunload",warn); document.removeEventListener("click",navigate,true); };
  },[leave]);
  const itemId = selectionItem(selection, catalog);
  useEffect(() => {
    if (!shouldFocusEditor.current) return;
    shouldFocusEditor.current = false;
    editor.current?.focus();
    if (photoShortcut.current) editor.current?.querySelector<HTMLElement>("#product-photo")?.focus();
    else if (window.matchMedia("(max-width: 1279px)").matches) editor.current?.scrollIntoView({block:"start"});
  }, [selection,batch]);
  function choose(value: EntitySelection, photo=false) {
    if (busy.current || operationBusy.current) return;
    try {
      const journal = readCatalogJournal(actorUserId);
      if (journal && (journal.entityId !== value.entityId || journal.entityType !== value.entityType)) { setError({ code: "OPERATION_UNCERTAIN", message: "Resuelve la operación pendiente del editor actual antes de cambiar de registro." }); return; }
      if (!leave()) return;
      photoShortcut.current=photo;
      shouldFocusEditor.current = true;
      setSelection(value); setError(null); setMessage(null);
    } catch { setError({ code: "SERVICE_UNAVAILABLE", message: "No pudimos comprobar las operaciones pendientes. Habilita el almacenamiento de esta pestaña." }); }
  }
  function setOperationBusy(value: boolean) { operationBusy.current = value; setOperating(value); if (value) setMessage(null); }
  const extra=extraCategory(catalog);
  const extras=section==="adicionales";
  const setup=extras && !extra;
  function create(type: CatalogEntityType, parentId?: string) {
    const entityId = type === "promotion" && parentId ? parentId : crypto.randomUUID();
    const row = newEntityRow(type,parentId);
    if (type==="catalog_item" && section==="promociones") {
      row.kind="promotion";
      row.category_id=catalog.categories.find(c=>c.slug==="promociones" && !c.deleted_at)?.id;
    }
    if (type==="catalog_item" && extras) row.category_id=extra?.id;
    if (type==="category" && setup) Object.assign(row,{name:"Adicionales",slug:"adicionales",active:true,sort_order:catalog.categories.length});
    choose({ entityType:type, entityId, row, creating:true });
  }
  async function reload(notice?: string) {
    if (busy.current) return;
    busy.current = true; setPending(true); setError(null);
    try {
      const result = await getAdminCatalogAction(true);
      if (!result.ok) { setError(result.error); return; }
      mark(false); setCatalog(result.data); setBatch(null); reset(n=>n+1);
      const row = selection ? entityRows(result.data, selection.entityType).find((entry) => (selection.entityType === "promotion" ? entry.item_id : entry.id) === selection.entityId) : null;
      if (setup && selection?.entityType==="category" && row && extraCategory(result.data)) {
        setSelection(null); setMessage("Categoría lista. Crea tu primer adicional."); return;
      }
      if (selection && row) setSelection(selectEntity(selection.entityType, row));
      setMessage(notice ?? "Versión actual cargada. Revisa los datos antes de guardar.");
    } catch { setError({ code: "SERVICE_UNAVAILABLE", message: "No pudimos cargar la carta. El formulario conserva su contenido." }); }
    finally { busy.current = false; setPending(false); }
  }
  async function discardAndReload() {
    try { if (readCatalogJournal(actorUserId)) { setError({ code: "OPERATION_UNCERTAIN", message: "Comprueba primero la operación pendiente." }); return; } }
    catch { setError({ code: "SERVICE_UNAVAILABLE", message: "No pudimos leer las operaciones pendientes." }); return; }
    if (leave()) {
      if (selection?.entityType==="catalog_item") sessionStorage.removeItem(draftKey(actorUserId,selection));
      await reload();
    }
  }
  const disabled = pending || operating;
  const quick = batch?.rows.length===1 && batch.mode!=="orden";
  const common = {catalog, actor:actorUserId, disabled, saved:reload, busy:setOperationBusy};
  function close() {
    if (quick) {mark(false); setBatch(null); return;}
    if (!leave()) return;
    setBatch(null); setSelection(null); requestAnimationFrame(()=>records.current?.querySelector("input")?.focus({preventScroll:true}));
  }
  function tools(mode:string, rows:Product[]) {
    photoShortcut.current=false; shouldFocusEditor.current=rows.length!==1 || mode==="orden";
    if (selection && !leave()) return;
    setSelection(null);
    setMessage(null); setBatch({mode,rows});
  }
  const label = { publicados:"Publicados",agotados:"Agotados",fotos:"Sin foto propia",borradores:"Borradores",pendientes:"Por revisar" };
  return <div className="min-w-0 space-y-3">
    <div className={selection ? "max-xl:sr-only" : "flex flex-wrap items-center justify-between gap-3"}>
      <h1 className="font-brand text-2xl sm:text-3xl text-brand-action">Administrar carta</h1>
      {(!batch || quick) && !selection && <Button className="max-sm:px-3 max-sm:text-sm" disabled={disabled || Boolean(extras && extra?.deleted_at)} onClick={()=>create(section==="categorias" || setup?"category":"catalog_item")}>
        {setup?"Crear categoría de adicionales":extras?"Nuevo adicional":section==="categorias"?"Nueva categoría":section==="promociones"?"Nueva promoción":"Nuevo producto"}
      </Button>}
    </div>
    {!selection && (!batch || quick) && <nav aria-label="Secciones de la carta" className="grid grid-cols-2 sm:grid-cols-4 gap-1 rounded-card bg-brand-subtle p-1">
      {sections.map(([key,title])=><Link key={key} href={"/administracion/carta?ver="+key} aria-current={section===key?"page":undefined}
        className="grid min-h-12 flex-auto place-items-center rounded-button px-3 text-sm font-bold aria-[current=page]:bg-brand-action aria-[current=page]:text-brand-surface">{title}</Link>)}
    </nav>}
    {Object.entries(label).filter(([key])=>key===section).map(([key,title])=><h2 key={key} className="text-xl font-bold">{title}</h2>)}
    {extras && !selection && (!batch || quick) && <p className="rounded-card bg-brand-subtle p-3 text-sm">{setup?"Primero crea y guarda la categoría Adicionales. ":extra?.deleted_at || !extra?.active?"Reactiva la categoría desde Categorías. ":""}Registra gaseosas, papas o chaufa con su propia porción y precio. Para salsas y elecciones de un plato, usa Opciones en su ficha.</p>}
    <FormFeedback error={error} message={message} />
    <div className={selection ? "grid items-start gap-4 xl:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]" : "space-y-4"}>
      <div id="registros-carta" ref={records} hidden={Boolean(batch) && !quick} className={selection?"hidden min-w-0 xl:block":"min-w-0"}>
        <CatalogList key={section} {...common} showHistory={setShowDeleted} compact={Boolean(selection)} section={section} tools={tools} items={filtered(catalog,section,showDeleted)}
          duplicate={item=>choose({entityType:"catalog_item",entityId:crypto.randomUUID(),row:duplicateRow(item,catalog),creating:true})}
          showDeleted={showDeleted} onSelect={choose} />
      </div>
      <section ref={editor} tabIndex={-1} aria-label="Edición de carta" className="min-w-0 scroll-mt-6 space-y-4 rounded-card focus:outline-none">
        {batch && <BulkEditor dirty={mark} {...common} items={batch.rows} mode={batch.mode} close={close} />}
        {selection && <>
          <a href="#registros-carta" onClick={event=>{event.preventDefault();close();}} className="inline-flex min-h-12 items-center font-semibold text-brand-action underline">Volver a la lista de productos</a>
          <EntityEditor key={selection.entityId+selection.entityType+epoch} dirty={mark}
            related={itemId && (!selection.row.deleted_at || selection.entityType!=="catalog_item") ? {backOnly:selection.entityType!=="catalog_item",catalog,itemId,showDeleted,disabled,onSelect:choose,onCreate:create} : undefined}
            selection={selection} catalog={catalog} actorUserId={actorUserId} onSaved={reload} onBusyChange={setOperationBusy} />
          <Button variant="secondary" disabled={disabled} onClick={discardAndReload}>Descartar cambios y cargar versión actual</Button>
        </>}
      </section>
    </div>
  </div>;
}
