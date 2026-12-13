import Link from "next/link";

import { CATALOG_FOCUS_CLASSES } from "../constants";
import { productHref, productPrice } from "../services/presentation";
import type { ProductDetailProps } from "../types/catalog";

const PAIRS = [
  ["promo-mostrito", "mostrito-octavo-pollo"],
  ["promo-pollo-entero", "pollo-entero-a-la-brasa"],
];

export function ComparePortions({ item, catalog }: Pick<ProductDetailProps, "item" | "catalog">) {
  const pair = PAIRS.find((slugs) => slugs.includes(item.slug));
  if (!pair) return null;
  const alternative = catalog.items.find((entry) => entry.id !== item.id && pair.includes(entry.slug) && entry.availability === "available");
  if (!alternative) return null;
  const category = catalog.categories.find((entry) => entry.id === alternative.categoryId);
  if (!category) return null;
  return <details className="rounded-card border border-brand-border px-4">
    <summary className={`min-h-12 cursor-pointer py-3 font-semibold text-brand-action ${CATALOG_FOCUS_CLASSES}`}>Comparar con la opción {alternative.kind === "promotion" ? "en promoción" : "regular"}</summary>
    <p className="font-semibold">{alternative.name} · {productPrice(alternative)}</p>
    <p className="mt-1 text-brand-muted">{[alternative.portionLabel, ...alternative.inclusions].filter(Boolean).join(" · ")}</p>
    <Link href={productHref(alternative, category.slug)} className={`inline-flex min-h-12 items-center font-semibold text-brand-action underline ${CATALOG_FOCUS_CLASSES}`}>Ver esta opción</Link>
  </details>;
}
