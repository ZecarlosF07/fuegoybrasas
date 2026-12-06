"use client";

import Image from "next/image";
import { useState } from "react";

import { CATALOG_HERO_PLATTER } from "../media";

export function CatalogHeroScene() {
  const [imageLoaded, setImageLoaded] = useState(false);

  return (
    <figure data-image-loaded={imageLoaded} className="group relative isolate mx-auto w-full max-w-sm min-w-0 pb-4 md:col-start-2 md:row-span-4 md:row-start-1 md:max-w-[42rem] md:pb-5">
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-[9%] top-[7%] bottom-[20%] rounded-[50%] bg-brand-primary/15 blur-3xl" />
      <div className="relative aspect-[5/3] perspective-[1050px] md:aspect-[4/3]">
        <div className="absolute inset-0 transform-3d motion-safe:transition-transform motion-safe:duration-panel motion-safe:ease-out motion-safe:group-hover:rotate-x-6 motion-safe:group-hover:-rotate-y-8">
          <div aria-hidden="true" className="pointer-events-none absolute inset-x-[10%] top-[1%] bottom-[10%] -translate-z-8 rounded-[50%] border border-brand-primary/45 motion-safe:group-data-[image-loaded=true]:animate-hero-halo">
            <div className="absolute inset-[5%] rounded-[50%] border border-brand-primary/25" />
          </div>
          <div aria-hidden="true" className="absolute inset-x-[13%] bottom-1 h-1/5 rounded-[50%] bg-brand-ink/90 blur-xl" />
          <div data-hero-platter className="absolute inset-0 translate-z-8">
            <div className="relative size-full motion-safe:group-data-[image-loaded=true]:animate-hero-arrival">
              <Image
                src={CATALOG_HERO_PLATTER}
                alt="Imagen referencial de un pollo a la brasa entero con papas fritas y crema"
                fill
                sizes="(max-width: 415px) calc(100vw - 32px), (max-width: 767px) 384px, (max-width: 1199px) 55vw, 654px"
                preload
                onLoad={() => setImageLoaded(true)}
                className="object-contain drop-shadow-xl"
              />
            </div>
          </div>
        </div>
      </div>
      <figcaption className="absolute right-0 bottom-0 rounded-field bg-brand-ink px-2 py-1 text-xs text-brand-surface">Imagen referencial</figcaption>
    </figure>
  );
}
