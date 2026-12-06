import Image from "next/image";

import { CATALOG_HERO_PLATTER } from "../media";

export function CatalogHeroScene() {
  return (
    <figure className="group relative isolate mx-auto w-full max-w-[42rem] min-w-0 pt-2 pb-8 md:pt-0 md:pb-5">
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-[9%] top-[7%] bottom-[20%] rounded-[50%] bg-brand-fire/15 blur-3xl" />
      <div className="relative aspect-[5/3] perspective-[1050px] md:aspect-[4/3]">
        <div className="absolute inset-0 transform-3d motion-safe:transition-transform motion-safe:duration-panel motion-safe:ease-out motion-safe:group-hover:rotate-x-6 motion-safe:group-hover:-rotate-y-8">
          <div aria-hidden="true" className="absolute inset-x-[10%] top-[1%] bottom-[10%] -translate-z-8 rounded-[50%] border border-brand-primary/45" />
          <div aria-hidden="true" className="absolute inset-x-[14%] top-[5%] bottom-[14%] -translate-z-6 rounded-[50%] border border-brand-primary/25" />
          <div aria-hidden="true" className="absolute inset-x-[13%] bottom-1 h-1/5 rounded-[50%] bg-brand-ink/90 blur-xl" />
          <div data-hero-platter className="absolute inset-0 translate-z-8">
            <div className="relative size-full motion-safe:animate-hero-arrival">
              <Image
                src={CATALOG_HERO_PLATTER}
                alt="Imagen referencial de un pollo a la brasa entero con papas fritas y crema"
                fill
                sizes="(max-width: 767px) calc(100vw - 32px), (max-width: 1199px) 55vw, 654px"
                preload
                className="object-contain drop-shadow-xl"
              />
            </div>
          </div>
        </div>
      </div>
      <figcaption className="absolute right-0 bottom-2 rounded-field bg-brand-ink px-2 py-1 text-xs text-brand-surface md:bottom-0">Imagen referencial</figcaption>
    </figure>
  );
}
