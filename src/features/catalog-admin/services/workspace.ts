import { newEntityRow } from "./fields";
import type { AdminCatalog, Product } from "../types/catalog-admin";

export const sections = [
  ["productos", "Productos"], ["categorias", "Categorías"], ["promociones", "Promociones"], ["adicionales", "Adicionales"],
];

export function priceOf(catalog: AdminCatalog, id: string) {
  const values = new Set(catalog.prices.filter(p => p.item_id === id && !p.deleted_at && p.mode !== "dine_in" && p.verified).map(p => p.price_cents));
  return values.size === 1 ? [...values][0] : null;
}

export function needsReview(catalog: AdminCatalog, item: Product) {
  return item.source_ref !== "C01" && (!item.content_verified || !item.online_enabled || !priceOf(catalog, item.id)
    || !catalog.categories.some(c => c.id === item.category_id && c.active && !c.deleted_at)
    || (item.kind === "promotion" && !catalog.promotions.some(p => p.item_id === item.id && p.enabled && !p.deleted_at)));
}

export function extraCategory(catalog:AdminCatalog) {
  return catalog.categories.find(category=>category.slug==="adicionales");
}

export function isExtra(catalog:AdminCatalog, item:Pick<Product,'category_id'> | Record<string,unknown>) {
  return catalog.categories.some(c=>c.id===item.category_id && ["adicionales","bebidas","guarniciones","gaseosas","extras"].includes(c.slug));
}

export function draftKey(actor:string,selection:import("../types/catalog-admin").EntitySelection) {
  const {row,entityId,creating}=selection;
  const id=creating ? "new."+String(row.slug || row.kind)+"."+String(row.category_id ?? "") : entityId+"."+row.revision;
  return "fyb.item."+actor+"."+id;
}

export function filtered(catalog: AdminCatalog, section: string, deleted = false) {
  return catalog.items.filter(item => {
    if (item.deleted_at && !deleted) return false;
    if (section==="adicionales") return item.kind==="regular" && isExtra(catalog,item);
    if (section==="productos") return item.kind==="regular" && !isExtra(catalog,item);
    switch (section) {
      case "promociones": return item.kind === "promotion";
      case "publicados": return item.publication_status === "published";
      case "agotados": return item.availability === "sold_out";
      case "fotos": return !item.image_path;
      case "borradores": return item.publication_status === "draft";
      case "pendientes": return needsReview(catalog, item);
      default: return true;
    }
  });
}

export function slugFor(name: string, taken: string[]) {
  const root = name.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").slice(0,110).replace(/^-|-$/g,"");
  let slug = root;
  for (let i = 2; taken.includes(slug); i++) slug = root + "-" + i;
  return slug;
}

export function duplicateRow(item: Product, catalog: AdminCatalog) {
  const name = (item.name.slice(0,110) + " (copia)").trim();
  return { ...newEntityRow("catalog_item",item.category_id), name, kind:item.kind, slug:slugFor(name,catalog.items.map(i=>i.slug)),
    portion_label:item.portion_label, description:item.description, inclusions:item.inclusions };
}
