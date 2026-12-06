import { CatalogHeroScene } from "./catalog-hero-scene";
import { buttonClasses } from "@/components/ui/button-classes";

export function CatalogHero() {
  return (
    <section aria-labelledby="bienvenida-titulo" className="relative isolate overflow-hidden bg-brand-ink text-brand-surface">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-radial-[ellipse_at_65%_72%] from-brand-action-hover to-transparent to-60% opacity-65 md:bg-radial-[ellipse_at_79%_52%]" />
      <div className="relative mx-auto grid max-w-content items-center gap-y-2 px-4 pt-6 pb-5 md:min-h-[26rem] md:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] md:grid-rows-[1fr_auto_auto_1fr] md:gap-x-6 md:gap-y-5 md:px-6 md:py-6 lg:min-h-[32rem] lg:px-8">
        <h1 id="bienvenida-titulo" className="z-10 min-w-0 text-center font-brand text-[clamp(2.25rem,9.5vw,3.5rem)] leading-none font-bold tracking-tight text-balance md:col-start-1 md:row-start-2 md:text-left md:text-[clamp(3.5rem,7vw,6.5rem)]">
          Pollo a <span className="text-brand-primary md:block">la brasa</span>
        </h1>
        <CatalogHeroScene />
        <div className="z-10 flex min-w-0 flex-col items-center gap-2 text-center md:col-start-1 md:row-start-3 md:items-start md:gap-3 md:text-left">
          <a href="#carta" className={`group w-full max-w-sm md:w-auto ${buttonClasses("primary")} focus-visible:ring-2 focus-visible:ring-brand-surface focus-visible:ring-offset-4 focus-visible:ring-offset-brand-ink`}>
            Explorar la carta
            <span aria-hidden="true" className="motion-safe:transition-transform motion-safe:duration-feedback motion-safe:group-hover:translate-x-1">→</span>
          </a>
          <p className="text-sm leading-5 md:text-base">Elige tus platos y pide por WhatsApp.</p>
        </div>
      </div>
    </section>
  );
}
