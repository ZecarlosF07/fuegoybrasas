import { CatalogHeroScene } from "./catalog-hero-scene";
import { publicVisitLocation } from "../services/location";
import type { CatalogProps } from "../types/catalog";
import { buttonClasses } from "@/components/ui/button-classes";

export function CatalogHero({ catalog }: CatalogProps) {
  const { address, directionsUrl } = publicVisitLocation(catalog.configuration);
  const showVisitLink = directionsUrl || address;

  return (
    <section aria-labelledby="bienvenida-titulo" className="relative isolate overflow-clip bg-linear-to-br from-brand-action via-brand-action-hover to-brand-ink text-brand-surface">
      <div className="mx-auto grid max-w-content items-center px-4 pt-3 pb-8 md:min-h-[clamp(29rem,62svh,42rem)] md:grid-cols-[44%_56%] md:px-6 md:py-10 lg:px-8">
        <CatalogHeroScene />
        <div data-hero-copy className="relative mx-auto w-full text-center md:col-start-1 md:row-start-1 md:text-left">
          <h1 id="bienvenida-titulo" className="relative mx-auto flex w-fit md:mx-0 -rotate-3 flex-col items-center font-brand text-campaign uppercase drop-shadow-md md:text-campaign-wide">
            <span className="overflow-hidden"><span data-hero-title-line className="block motion-safe:animate-title-reveal">Hoy toca</span></span>{" "}
            <span className="overflow-hidden"><span data-hero-title-line className="block text-brand-primary motion-safe:animate-title-reveal motion-safe:[animation-delay:120ms]">pollito.</span></span>
            <svg aria-hidden="true" viewBox="0 0 260 14" className="absolute top-full mt-1 w-4/5 fill-brand-primary">
              <path d="M2 10Q95-4 222 3L258 7Q154 4 10 14Z"/>
            </svg>
          </h1>
          <p className="mx-auto mt-6 max-w-[34ch] py-1 md:mx-0 md:mt-9 font-medium leading-6 text-pretty motion-safe:animate-dish-reveal motion-safe:[animation-delay:160ms] md:text-lg">Pollo a la brasa, mostritos, alitas y platos criollos en Parcona.</p>
          <div className="mt-5 flex flex-wrap items-stretch justify-center md:justify-start gap-2 motion-safe:animate-dish-reveal motion-safe:[animation-delay:210ms] md:gap-3">
            <a href="#carta" className={`${buttonClasses("primary")} group/anchor px-3 text-sm focus-visible:outline-brand-surface md:px-5 md:text-base`}>Ver la carta <span aria-hidden="true" className="motion-safe:transition-transform motion-safe:duration-feedback motion-safe:group-hover/anchor:translate-y-0.5 motion-safe:group-focus-visible/anchor:translate-y-0.5">↓</span></a>
            {showVisitLink && <a href="#visitanos" className="inline-flex min-h-12 items-center justify-center rounded-button border border-brand-surface bg-brand-action-hover px-3 text-center text-sm font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-surface hover:bg-brand-action md:px-5 md:text-base">Cómo llegar</a>}
          </div>
        </div>
      </div>
    </section>
  );
}
