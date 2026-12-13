import { isExtra, priceOf } from "./workspace";
import type { AdminCatalog, Product } from "../types/catalog-admin";

export function productLabel(item:Product) {
  return [item.name,item.portion_label].filter(Boolean).join(" · ");
}
export function parts(catalog:AdminCatalog,id:string) {
  return catalog.items.filter(item=>item.id!==id && item.kind==="regular" && !item.deleted_at &&
    item.source_ref!=="C01" && item.publication_status==="published" && item.availability==="available" &&
    item.content_verified && item.online_enabled && catalog.categories.some(c=>c.id===item.category_id && c.active && !c.deleted_at))
    .map(item=>({item,extra:isExtra(catalog,item),label:productLabel(item),price:priceOf(catalog,item.id)}));
}
export function parsePart(line:string) {
  const match=/^([1-9][0-9]?) × (.+)$/.exec(line);
  return { count:match ? Number(match[1]) : 1, label:match?.[2] ?? line };
}
export function changeCount(lines:string[],label:string,delta:number,index=lines.findIndex(line=>parsePart(line).label===label)) {
  if (index<0) return delta>0 ? [...lines,"1 × "+label] : lines;
  const count=parsePart(lines[index]).count+delta;
  if (count>99) return lines;
  if (!count) return lines.filter((_,i)=>i!==index);
  return lines.map((line,i)=>i===index ? count+" × "+label : line);
}
