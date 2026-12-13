"use client";

import Form from "next/form";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import type { FocusEvent } from "react";

import { CategoryNav } from "./category-nav";
import { ProductCard } from "./product-card";
import { CATALOG_ALL_CATEGORIES, CATALOG_CATEGORY_PARAM, CATALOG_CONTENT_CLASSES, CATALOG_FOCUS_CLASSES, CATALOG_SEARCH_MAX_LENGTH, CATALOG_SEARCH_PARAM } from "../constants";
import { useCatalogReveal } from "../hooks/use-catalog-reveal";
import { visibleCategoryItems } from "../services/media";
import { catalogHref, catalogSearchQuery, catalogSearchTerms, matchesCatalogSearch, selectedCategorySlug } from "../services/presentation";
import type { CatalogViewProps } from "../types/catalog";
import { Button } from "@/components/ui/button";
import { TextField } from "@/components/ui/text-field";

export function CatalogMenu({ catalog, selectedSlug = CATALOG_ALL_CATEGORIES, search = "" }: CatalogViewProps) {
  const params = useSearchParams();
  const currentSlug = selectedCategorySlug(catalog, params ? params.get(CATALOG_CATEGORY_PARAM) ?? CATALOG_ALL_CATEGORIES : selectedSlug);
  const query = params ? catalogSearchQuery(params.get(CATALOG_SEARCH_PARAM)) : search;
  const terms = catalogSearchTerms(query);
  const sections = visibleCategoryItems(catalog, currentSlug).map(({ category, items }) => ({
    category, items: terms.length ? items.filter((item) => matchesCatalogSearch(item, terms)) : items,
  })).filter(({ items }) => items.length > 0);
  const count = sections.reduce((total, section) => total + section.items.length, 0);
  const categoryName = catalog.categories.find((category) => category.slug === currentSlug)?.name ?? "Toda la carta";
  const resultsKey = JSON.stringify([currentSlug, query]);
  const results = useCatalogReveal(resultsKey);

  function revealResult(event: FocusEvent<HTMLDivElement>) {
    if (!event.target.matches(":focus-visible")) return;
    const bar = document.getElementById("categorias-carta");
    if (bar && event.target.getBoundingClientRect().top < bar.getBoundingClientRect().bottom) {
      event.target.scrollIntoView({ block: "center" });
    }
  }

  return <>
    <CategoryNav categories={catalog.categories} selectedSlug={currentSlug} search={query} />
    <div className={CATALOG_CONTENT_CLASSES}>
      <Form action="/#carta" role="search" aria-label="Buscar en la carta" className="flex max-w-2xl flex-wrap items-end gap-3">
        <input type="hidden" name={CATALOG_CATEGORY_PARAM} value={currentSlug} />
        <div className="min-w-0 flex-1 basis-32"><TextField key={query} id="buscar-plato" type="search" name={CATALOG_SEARCH_PARAM} label="Buscar un plato" placeholder="Ej. 1/4 pollo" maxLength={CATALOG_SEARCH_MAX_LENGTH} defaultValue={query} /></div>
        <Button variant="secondary" type="submit">Buscar</Button>
      </Form>
      <div className={query ? "mt-4 flex flex-wrap items-center justify-between gap-2" : "sr-only"}>
        <p role="status" className="min-w-0 break-words">{query ? `${count} ${count === 1 ? "resultado" : "resultados"} para «${query}»` : `${categoryName}. ${count} ${count === 1 ? "plato" : "platos"}.`}</p>
        {query && <Link href={catalogHref(currentSlug)} className={"inline-flex min-h-12 items-center font-semibold text-brand-action underline " + CATALOG_FOCUS_CLASSES}>Limpiar búsqueda</Link>}
      </div>
      <div id="resultados-carta" ref={results} key={resultsKey} onFocusCapture={revealResult} className="flow-root motion-safe:transition-opacity motion-safe:duration-panel motion-safe:ease-out motion-safe:starting:opacity-90">
        {!count && <div className="mt-4 rounded-card border border-brand-border p-4">
          <p>{query ? "Prueba con otro nombre o ingrediente." : "Por ahora no hay platos en esta categoría. Elige otra categoría para seguir explorando."}</p>
          {query && currentSlug !== CATALOG_ALL_CATEGORIES && <Link href={catalogHref(CATALOG_ALL_CATEGORIES, query)} className={`inline-flex min-h-12 items-center font-semibold text-brand-action underline ${CATALOG_FOCUS_CLASSES}`}>Buscar en toda la carta</Link>}
        </div>}
        {sections.map(({ category, items }) => <section key={category.id} aria-labelledby={`categoria-${category.slug}`} className="mt-4 scroll-mt-32 md:mt-6">
          <div className="mb-2 flex items-center gap-3"><h2 id={`categoria-${category.slug}`} className="font-brand text-section-mobile md:text-section-desktop">{category.name}</h2><span className="text-sm text-brand-muted">{items.length} {items.length === 1 ? "plato" : "platos"}</span><span data-catalog-reveal aria-hidden="true" className="h-px flex-1 origin-left bg-brand-border motion-safe:data-[revealed=true]:animate-category-line" /></div>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 md:gap-6 motion-safe:md:[&>article:nth-child(even)]:[animation-delay:45ms] lg:grid-cols-3 motion-safe:lg:[&>article:nth-child(3n+1)]:[animation-delay:0ms] motion-safe:lg:[&>article:nth-child(3n+2)]:[animation-delay:45ms] motion-safe:lg:[&>article:nth-child(3n)]:[animation-delay:90ms]">
            {items.map((item) => <ProductCard key={item.id} item={item} selectedSlug={currentSlug} search={query} orderingEnabled={catalog.configuration.orderingEnabled} />)}
          </div>
        </section>)}
      </div>
    </div>
  </>;
}
