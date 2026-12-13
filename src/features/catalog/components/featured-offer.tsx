import Link from "next/link";

import { ProductImage } from "./product-image";
import { CATALOG_CONTENT_CLASSES, CATALOG_FOCUS_CLASSES } from "../constants";
import { orderUnitPrice, productHref, productPrice } from "../services/presentation";
import type { CatalogProps } from "../types/catalog";
import { ProductCardAction } from "@/features/cart/components/product-card-action";

export function FeaturedOffer({ catalog }: CatalogProps) {
  const item = catalog.items.find((entry) => entry.kind === "promotion" &&
    entry.availability === "available" && orderUnitPrice(entry) !== null);
  if (!item) return null;
  const href = productHref(item, "todas");
  return <section aria-label="Promoción destacada" className="border-b border-brand-border bg-brand-subtle">
    <div className={`${CATALOG_CONTENT_CLASSES} grid items-center gap-3 py-4 sm:grid-cols-[1fr_auto] md:gap-6`}>
      <Link href={href} className={`flex min-w-0 items-center gap-3 rounded-card md:gap-5 ${CATALOG_FOCUS_CLASSES}`}>
        <ProductImage item={item} thumbnail />
        <div className="min-w-0 wrap-anywhere">
          <p className="text-sm font-extrabold tracking-wide text-brand-action uppercase">En promoción</p>
          <h2 className="font-brand text-2xl leading-tight">{item.name} <span className="ml-1 inline-block font-ui text-xl font-extrabold tabular-nums text-brand-action">{productPrice(item)}</span></h2>
          <p className="text-sm text-brand-muted">{[item.portionLabel, ...item.inclusions].filter(Boolean).join(" · ")}</p>
        </div>
      </Link>
      <ProductCardAction item={item} orderingEnabled={catalog.configuration.orderingEnabled} detailHref={href} featured />
    </div>
  </section>;
}
