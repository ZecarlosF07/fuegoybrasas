import { CatalogHero } from "./catalog-hero";
import { CatalogMenu } from "./catalog-menu";
import { CatalogVisit } from "./catalog-visit";
import { CategoryHighlights } from "./category-highlights";
import { FeaturedOffer } from "./featured-offer";
import { VisitStatus } from "./visit-status";
import { CATALOG_ALL_CATEGORIES, CATALOG_CONTENT_CLASSES } from "../constants";
import { selectedCategorySlug } from "../services/presentation";
import type { CatalogViewProps } from "../types/catalog";

export function CatalogView({ catalog, selectedSlug = CATALOG_ALL_CATEGORIES, search = "" }: CatalogViewProps) {
  const showHero = selectedCategorySlug(catalog, selectedSlug) === CATALOG_ALL_CATEGORIES && !search;
  const Heading = showHero ? "h2" : "h1";
  return (
    <main id="contenido" tabIndex={-1} className="pb-8 focus:outline-none">
      {showHero && <CatalogHero catalog={catalog} />}
      {showHero && <FeaturedOffer catalog={catalog} />}
      {showHero && <div className={`${CATALOG_CONTENT_CLASSES} mt-4`}><CategoryHighlights catalog={catalog} /></div>}
      <section id="carta" tabIndex={-1} aria-labelledby="carta-titulo" className={`scroll-mt-2 focus:outline-none ${showHero ? "mt-5 md:mt-6" : "pt-4 md:pt-6"}`}>
        <div className={`${CATALOG_CONTENT_CLASSES} mb-2 flex flex-wrap items-end justify-between gap-1`}>
          <Heading id="carta-titulo" className="font-brand text-brand-mobile text-brand-action md:text-[2.5rem] md:leading-tight">Nuestra carta</Heading>
          <p className="text-sm text-brand-muted"><VisitStatus catalog={catalog} /> · Pedidos por WhatsApp</p>
        </div>
        {catalog.items.length > 0
          ? <CatalogMenu catalog={catalog} selectedSlug={selectedSlug} search={search} />
          : <div className={CATALOG_CONTENT_CLASSES}><div className="rounded-card border border-brand-border bg-brand-surface p-6"><p>Estamos preparando nuestra carta.</p><p className="mt-2 text-brand-muted">Vuelve a consultarla pronto para conocer nuestros platos y promociones.</p></div></div>}
      </section>
      <div className={CATALOG_CONTENT_CLASSES}>
        <CatalogVisit catalog={catalog} />
      </div>
    </main>
  );
}
