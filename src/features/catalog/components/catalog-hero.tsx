import { CatalogHeroScene } from "./catalog-hero-scene";
import type { CatalogProps } from "../types/catalog";
import { buttonClasses } from "@/components/ui/button-classes";

export function CatalogHero({ catalog }: CatalogProps) {
  const { locationVerified, mapsUrl, address } = catalog.configuration;
  const showVisitLink = locationVerified && (mapsUrl || address);

  return (
    <section aria-labelledby="bienvenida-titulo" className="bg-brand-action-hover text-brand-surface">
      <CatalogHeroScene />
      <div className="mx-auto grid max-w-content items-end gap-3 px-4 pt-4 pb-5 md:grid-cols-[minmax(0,1fr)_auto] md:gap-8 md:px-6 md:py-6 lg:px-8">
        <div>
          <h1 id="bienvenida-titulo" className="font-brand text-brand-mobile font-bold leading-none tracking-tight text-balance md:text-[clamp(2.75rem,5vw,4.5rem)]">
            Nos vemos <span className="text-brand-primary">en la mesa.</span>
          </h1>
          <p className="mt-2 max-w-xl leading-6 text-pretty">Pollo a la brasa, mostritos, alitas y platos criollos en Parcona.</p>
        </div>
        <div className="grid grid-cols-2 items-stretch gap-2 md:flex md:flex-wrap md:justify-end">
          <a href="#carta" className={`${buttonClasses("primary")} ${showVisitLink ? "" : "col-span-2"} px-2 text-sm focus-visible:outline-brand-surface md:px-5 md:text-base`}>Ver la carta</a>
          {showVisitLink && <a href="#visitanos" className="inline-flex min-h-12 items-center justify-center rounded-button border border-brand-surface px-2 text-center text-sm font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-surface hover:bg-brand-action md:px-5 md:text-base">Cómo llegar al local</a>}
        </div>
      </div>
    </section>
  );
}
