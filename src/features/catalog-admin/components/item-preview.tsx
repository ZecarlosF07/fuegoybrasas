import { ItemPhoto } from "./item-photo";
import { priceOf } from "../services/workspace";
import type { PreviewProps } from "../types/catalog-admin";
import { formatPen } from "@/lib/money/utils";

export function ItemPreview({row,catalog,id}:PreviewProps) {
  const price=priceOf(catalog,id);
  return <article className="mx-auto max-w-sm space-y-3 rounded-card border border-brand-border p-4">
    <div className="relative aspect-4/3"><ItemPhoto path={row.image_path} slug={row.slug}/></div>
    {!row.image_path && <p className="text-sm text-brand-muted">Imagen referencial si está disponible</p>}
    <h3 className="font-brand text-2xl">{String(row.name || "Nombre del plato")}</h3>
    <strong className="text-xl text-brand-action">{price ? formatPen(price) : "Precio por confirmar"}</strong>
    <p className="font-bold">{String(row.portion_label ?? "")}</p>
    <p className="wrap-anywhere">{Array.isArray(row.inclusions)?row.inclusions.join(" · "):String(row.inclusions ?? "").split("\n").join(" · ")}</p>
    <p className="wrap-anywhere">{String(row.description ?? "")}</p>
    {row.availability==="sold_out" && <p className="font-bold">Agotado por ahora</p>}
  </article>;
}
