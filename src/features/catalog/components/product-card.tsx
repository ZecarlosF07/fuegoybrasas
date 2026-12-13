import Link from "next/link";

import { ProductImage } from "./product-image";
import { ProductPrice } from "./product-price";
import { productHref } from "../services/presentation";
import type { ProductCardProps } from "../types/catalog";
import { ProductCardAction } from "@/features/cart/components/product-card-action";

export function ProductCard({ item, selectedSlug, search, orderingEnabled = false }: ProductCardProps) {
  const href = productHref(item, selectedSlug, search);
  const label = item.name + (item.portionLabel ? ", " + item.portionLabel : "");
  return <article data-catalog-reveal className="group flex h-full flex-col overflow-hidden rounded-card border border-brand-border bg-brand-surface transition-colors duration-feedback hover:border-brand-control-border motion-safe:data-[revealed=true]:animate-dish-reveal motion-safe:focus-within:animate-none motion-reduce:transition-none">
    <Link id={`plato-${item.slug}`} href={href} aria-label={"Ver detalle de " + label} aria-describedby={`precio-${item.slug}`} className="group/detail block scroll-mt-32 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-brand-action">
      <ProductImage item={item} />
      <div className="flex flex-wrap items-baseline justify-between gap-1 px-4 pt-3">
        <h3 className="font-brand text-[1.375rem] leading-tight group-hover:text-brand-action">{item.name} <svg aria-hidden="true" viewBox="0 0 20 20" className="inline size-4 text-brand-action"><path d="m7 4 6 6-6 6" stroke="currentColor" strokeWidth="2" fill="none" /></svg></h3>
        <div id={`precio-${item.slug}`}><ProductPrice item={item} /></div>
        {item.portionLabel && <p className="w-full font-medium text-brand-muted">{item.portionLabel}</p>}
      </div>
    </Link>
    <div className="flex flex-1 flex-col gap-2 px-4 pt-2 pb-4">
      {item.kind === "promotion" && <p className="self-start rounded-full bg-brand-action px-3 py-1 text-sm font-bold text-brand-surface">En promoción</p>}
      {item.availability === "sold_out" && <p className="font-semibold text-brand-muted">Agotado por ahora</p>}
      {item.inclusions.length > 0 && <p className="leading-6 text-brand-muted">{item.inclusions.join(" · ")}</p>}
      <div className="mt-auto"><ProductCardAction item={item} orderingEnabled={orderingEnabled} detailHref={href} /></div>
    </div>
  </article>;
}
