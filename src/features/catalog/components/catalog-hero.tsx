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
      <div data-hero-copy className="relative mx-auto w-full max-w-[24rem] px-5 py-14 text-center md:max-w-[48%] md:px-4">
        <h1 id="bienvenida-titulo" className="flex flex-col items-center gap-1 font-brand text-[clamp(2rem,9vw,2.75rem)] font-bold leading-none tracking-tight md:text-[clamp(2.5rem,5vw,4.75rem)]">
          <span className="overflow-hidden"><span data-hero-title-line className="block bg-brand-ink px-3 py-1 text-brand-surface motion-safe:animate-title-reveal md:px-5 md:py-2">Nos vemos</span></span>{" "}
          <span className="overflow-hidden"><span data-hero-title-line className="block bg-brand-primary px-3 py-1 text-brand-on-primary motion-safe:animate-title-reveal motion-safe:[animation-delay:120ms] md:px-5 md:py-2">en la mesa.</span></span>
        </h1>
        <p className="mx-auto mt-3 max-w-[31ch] leading-6 text-pretty motion-safe:animate-dish-reveal motion-safe:[animation-delay:160ms] md:text-lg">Pollo a la brasa, mostritos, alitas y platos criollos en Parcona.</p>
        <div className="mt-4 flex flex-wrap items-stretch justify-center gap-2 motion-safe:animate-dish-reveal motion-safe:[animation-delay:210ms] md:gap-3">
          <a href="#carta" className={`${buttonClasses("primary")} group/anchor px-3 text-sm focus-visible:outline-brand-surface md:px-5 md:text-base`}>Ver la carta <span aria-hidden="true" className="motion-safe:transition-transform motion-safe:duration-feedback motion-safe:group-hover/anchor:translate-y-0.5 motion-safe:group-focus-visible/anchor:translate-y-0.5">↓</span></a>
          {showVisitLink && <a href="#visitanos" className="inline-flex min-h-12 items-center justify-center rounded-button border border-brand-surface bg-brand-ink px-3 text-center text-sm font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-surface hover:bg-brand-action md:px-5 md:text-base">Cómo llegar al local</a>}
        </div>
      </div>
    </section>
  );
}
