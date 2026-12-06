import { CatalogHeroScene } from "./catalog-hero-scene";
import type { CatalogProps } from "../types/catalog";
import { buttonClasses } from "@/components/ui/button-classes";

export function CatalogHero({ catalog }: CatalogProps) {
  const { locationVerified, mapsUrl, address } = catalog.configuration;
  const showVisitLink = locationVerified && (mapsUrl || address);

  return (
    <section aria-labelledby="bienvenida-titulo" className="relative isolate overflow-hidden bg-brand-ink text-brand-surface">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-linear-to-br from-brand-action-hover via-brand-action-hover/75 to-brand-ink md:bg-linear-to-r" />
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-radial-[ellipse_at_50%_55%] from-brand-primary/20 to-transparent to-55% md:bg-radial-[ellipse_at_73%_52%]" />
      <div className="relative mx-auto grid max-w-content items-center gap-y-2 px-4 pt-6 pb-5 md:min-h-[26rem] md:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] md:grid-rows-[1fr_auto_auto_1fr] md:gap-x-6 md:gap-y-5 md:px-6 md:py-6 lg:min-h-[32rem] lg:px-8">
        <h1 id="bienvenida-titulo" className="z-10 min-w-0 text-center font-brand text-[clamp(2.25rem,9.5vw,3.5rem)] leading-none font-bold tracking-tight text-balance md:col-start-1 md:row-start-2 md:text-left md:text-[clamp(3.5rem,7vw,6.5rem)]">
          Ven con <span className="text-brand-primary md:block">hambre.</span>
        </h1>
        <CatalogHeroScene />
        <div className="z-10 flex min-w-0 flex-col items-center gap-2 text-center md:col-start-1 md:row-start-3 md:items-start md:gap-3 md:text-left">
          <p className="max-w-sm text-base leading-6 text-pretty">Pollo a la brasa, mostritos, alitas y platos a la carta en Parcona.</p>
          <a href="#carta" className={`group w-full max-w-sm md:w-auto ${buttonClasses("primary")} focus-visible:ring-2 focus-visible:ring-brand-surface focus-visible:ring-offset-4 focus-visible:ring-offset-brand-ink`}>
            Explorar la carta
            <span aria-hidden="true" className="motion-safe:transition-transform motion-safe:duration-feedback motion-safe:group-hover:translate-x-1">→</span>
          </a>
          {showVisitLink && <a href="#visitanos" className="inline-flex min-h-12 items-center rounded-field px-2 font-semibold text-brand-surface underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-surface md:px-0">Cómo llegar al local</a>}
        </div>
      </div>
    </section>
  );
}
