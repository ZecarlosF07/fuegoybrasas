import Link from "next/link";
import { useEffect, useRef } from "react";

import { CATALOG_ALL_CATEGORIES, CATALOG_CONTENT_CLASSES, CATALOG_FOCUS_CLASSES } from "../constants";
import { catalogHref } from "../services/presentation";
import type { CategoryNavProps } from "../types/catalog";

export function CategoryNav({ categories, selectedSlug, search }: CategoryNavProps) {
  const rail = useRef<HTMLDivElement>(null);
  const active = useRef<HTMLAnchorElement>(null);
  useEffect(() => {
    const scroller = rail.current;
    const link = active.current;
    if (!scroller || !link || scroller.scrollWidth === scroller.clientWidth) return;
    const railBounds = scroller.getBoundingClientRect();
    const linkBounds = link.getBoundingClientRect();
    if (linkBounds.left >= railBounds.left && linkBounds.right <= railBounds.right) return;
    const centeredPosition = scroller.scrollLeft + linkBounds.left - railBounds.left - (railBounds.width - linkBounds.width) / 2;
    scroller.scrollTo({ left: centeredPosition });
  }, [selectedSlug]);

  const entries = [{ slug: CATALOG_ALL_CATEGORIES, name: "Toda la carta" }, ...categories];
  return (
    <nav id="categorias-carta" aria-label="Categorías de la carta" className="sticky top-0 z-10 mb-4 border-b border-brand-border bg-brand-surface">
      <div ref={rail} className={`${CATALOG_CONTENT_CLASSES} overflow-x-auto py-2`}>
        <div className="flex w-max min-w-full justify-center gap-2 sm:w-full sm:flex-wrap">
          {entries.map((entry) => {
            const selected = selectedSlug === entry.slug;
            const canClear = selected && entry.slug !== CATALOG_ALL_CATEGORIES;
            const href = catalogHref(canClear ? CATALOG_ALL_CATEGORIES : entry.slug, search);
            return <Link key={entry.slug} ref={selected ? active : undefined} href={href} scroll={false} prefetch={false} aria-current={selected ? "true" : undefined}
              aria-description={canClear ? "Activa de nuevo para ver toda la carta" : undefined}
              onNavigate={(event) => {
                event.preventDefault();
                if (window.location.search + window.location.hash === href.slice(1)) return;
                const results = document.getElementById("resultados-carta");
                window.history.pushState(null, "", href);
                if (results && results.getBoundingClientRect().top < 0) document.getElementById("carta")?.scrollIntoView({ block: "start" });
              }}
              className={`inline-flex min-h-12 max-w-full shrink-0 items-center rounded-button border px-3 font-semibold wrap-anywhere motion-safe:transition-[background-color,border-color,color,scale] motion-safe:duration-feedback motion-safe:ease-out motion-safe:active:scale-[0.97] md:px-4 ${CATALOG_FOCUS_CLASSES} ${selected ? "border-brand-action bg-brand-action text-brand-surface" : "border-brand-control-border bg-brand-surface text-brand-ink hover:bg-brand-subtle"}`}>
              <span className="relative">{entry.name}{selected && <span aria-hidden="true" className="absolute inset-x-0 -bottom-0.5 h-0.5 origin-left rounded-full bg-brand-primary motion-safe:animate-category-line" />}</span>
            </Link>;
          })}
        </div>
      </div>
      <p className={`${CATALOG_CONTENT_CLASSES} pb-2 text-xs text-brand-muted sm:hidden`}>Desliza para ver más categorías <span aria-hidden="true">↔</span></p>
    </nav>
  );
}
