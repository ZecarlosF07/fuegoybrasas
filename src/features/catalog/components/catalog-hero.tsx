import { CatalogHeroScene } from "./catalog-hero-scene";
import { buttonClasses } from "@/components/ui/button-classes";

export function CatalogHero() {
  return (
    <section aria-labelledby="bienvenida-titulo" className="relative isolate overflow-hidden bg-brand-ink text-brand-surface">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-radial-[ellipse_at_65%_72%] from-brand-action-hover to-transparent to-60% opacity-65 md:bg-radial-[ellipse_at_79%_52%]" />
      <div className="relative mx-auto grid max-w-content items-center px-4 pt-7 md:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] md:px-6 md:py-6 lg:min-h-[32rem] lg:px-8">
        <div className="z-10 flex min-w-0 flex-col items-start gap-4 lg:gap-6">
          <p className="flex items-center gap-3 text-sm font-bold tracking-wide text-brand-primary">
            <span aria-hidden="true" className="h-px w-6 bg-current" />Fuego y Brasas · Parcona
          </p>
          <h1 id="bienvenida-titulo" className="font-brand text-[clamp(2.75rem,7vw,6.5rem)] leading-[0.95] font-bold tracking-tight">
            Pollo a <span className="block text-brand-primary">la brasa</span>
          </h1>
          <p className="max-w-xs leading-6">También tenemos mostritos y alitas. Elige tus platos y haz tu pedido por WhatsApp.</p>
          <a href="#carta" className={`group ${buttonClasses("primary")} focus-visible:ring-2 focus-visible:ring-brand-surface focus-visible:ring-offset-4 focus-visible:ring-offset-brand-ink`}>
            Explorar la carta
            <span aria-hidden="true" className="motion-safe:transition-transform motion-safe:duration-feedback motion-safe:group-hover:translate-x-1">→</span>
          </a>
        </div>
        <CatalogHeroScene />
      </div>
    </section>
  );
}
