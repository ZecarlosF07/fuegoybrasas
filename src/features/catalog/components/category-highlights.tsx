import Image from "next/image";
import Link from "next/link";

import { CATALOG_FOCUS_CLASSES } from "../constants";
import { resolveCatalogMedia } from "../services/media";
import { productHref } from "../services/presentation";
import type { CatalogProps } from "../types/catalog";
import { getPublicEnvironment } from "@/lib/env/public";

const HIGHLIGHTS = [
  { label: "Para uno", slugs: ["promo-mostrito", "mostrito-octavo-pollo"] },
  { label: "Para compartir", slugs: ["combo-mostrito", "promo-pollo-entero"] },
  { label: "A la carta", slugs: ["lomo-saltado", "tallarin-saltado", "chaufa-pollo"] },
];

export function CategoryHighlights({ catalog }: CatalogProps) {
  const suggestions = HIGHLIGHTS.flatMap(({ label, slugs }) => {
    const available = catalog.items.filter((entry) => entry.availability === "available" && slugs.includes(entry.slug));
    const item = available.toSorted((first, second) => slugs.indexOf(first.slug) - slugs.indexOf(second.slug))[0];
    const category = catalog.categories.find((entry) => entry.id === item?.categoryId);
    return item && category ? [{ label, item, category }] : [];
  });
  if (suggestions.length < 2) return null;
  const supabaseUrl = getPublicEnvironment().NEXT_PUBLIC_SUPABASE_URL;

  return (
    <section aria-label="Ideas para tu pedido">
      <div className="flex flex-wrap gap-2 md:gap-3">
        {suggestions.map(({ label, item, category }) => {
          const media = resolveCatalogMedia(item, supabaseUrl);
          return <Link key={label} href={productHref(item, category.slug)} aria-label={`${label}: ${item.name}`}
            className={`group flex min-h-12 min-w-0 flex-1 basis-24 items-center gap-2 rounded-card border border-brand-border bg-brand-surface px-2 py-2 text-sm hover:border-brand-control-border md:basis-56 md:gap-3 md:p-3 md:text-base ${CATALOG_FOCUS_CLASSES}`}>
            {media && <span className="relative hidden size-12 shrink-0 overflow-hidden rounded-field sm:block">
              <Image src={media.src} alt="" fill sizes="48px" className="object-cover" />
            </span>}
            <span className="min-w-0 flex-1"><span className="block font-semibold text-brand-action">{label}</span><span className="hidden text-sm text-brand-muted md:block">{item.name}</span></span>
            <span aria-hidden="true" className="hidden text-brand-action sm:inline">↗</span>
          </Link>;
        })}
      </div>
    </section>
  );
}
