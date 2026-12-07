import { CatalogHeroScene } from "./catalog-hero-scene";
import { publicVisitLocation } from "../services/location";
import type { CatalogProps } from "../types/catalog";
import { buttonClasses } from "@/components/ui/button-classes";

export function CatalogHero({ catalog }: CatalogProps) {
  const { address, directionsUrl } = publicVisitLocation(catalog.configuration);
  const showVisitLink = directionsUrl || address;

  return (
    <section aria-labelledby="bienvenida-titulo" className="relative isolate grid min-h-[clamp(27rem,125vw,32rem)] w-full place-items-center bg-brand-action-hover text-brand-surface md:min-h-[clamp(27rem,38vw,42rem)]">
      <CatalogHeroScene />
      <div data-hero-copy className="relative mx-auto w-full max-w-[24rem] px-5 py-14 text-center motion-safe:animate-panel-enter md:max-w-[48%] md:px-4">
        <h1 id="bienvenida-titulo" className="flex flex-col items-center gap-1 font-brand text-[clamp(2rem,9vw,2.75rem)] font-bold leading-none tracking-tight md:text-[clamp(2.5rem,5vw,4.75rem)]">
          <span className="bg-brand-ink px-3 py-1 text-brand-surface md:px-5 md:py-2">Nos vemos</span>{" "}
          <span className="bg-brand-primary px-3 py-1 text-brand-on-primary md:px-5 md:py-2">en la mesa.</span>
        </h1>
        <p className="mx-auto mt-3 max-w-[31ch] leading-6 text-pretty md:text-lg">Pollo a la brasa, mostritos, alitas y platos criollos en Parcona.</p>
        <div className="mt-4 flex flex-wrap items-stretch justify-center gap-2 md:gap-3">
          <a href="#carta" className={`${buttonClasses("primary")} px-3 text-sm focus-visible:outline-brand-surface md:px-5 md:text-base`}>Ver la carta</a>
          {showVisitLink && <a href="#visitanos" className="inline-flex min-h-12 items-center justify-center rounded-button border border-brand-surface bg-brand-ink px-3 text-center text-sm font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-surface hover:bg-brand-action md:px-5 md:text-base">Cómo llegar al local</a>}
        </div>
      </div>
    </section>
  );
}
