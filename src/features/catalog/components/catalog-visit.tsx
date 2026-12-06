import { BusinessInfo } from "./business-info";
import type { CatalogProps } from "../types/catalog";

export function CatalogVisit({ catalog }: CatalogProps) {
  return (
    <section id="visitanos" tabIndex={-1} aria-labelledby="visitanos-titulo" className="mt-12 grid scroll-mt-6 gap-6 rounded-card border border-brand-border bg-brand-surface p-6 md:grid-cols-2 md:p-8">
      <div><h2 id="visitanos-titulo" className="font-brand text-section-mobile font-semibold">Visítanos en Parcona</h2></div>
      <div className="flex flex-col justify-center"><BusinessInfo catalog={catalog} /></div>
    </section>
  );
}
