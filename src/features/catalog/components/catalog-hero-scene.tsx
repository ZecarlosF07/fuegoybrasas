"use client";

import Image from "next/image";
import { useState } from "react";

import { CATALOG_HERO_TABLE } from "../media";

export function CatalogHeroScene() {
  const [imageLoaded, setImageLoaded] = useState(false);

  return (
    <figure data-image-loaded={imageLoaded} className="group relative mx-auto aspect-[2/1] w-full max-w-[90rem] overflow-hidden bg-brand-ink md:aspect-auto md:h-[clamp(19rem,38vw,31rem)]">
      <div data-hero-photo className="absolute inset-0 motion-safe:group-data-[image-loaded=true]:animate-hero-arrival">
        <Image
          src={CATALOG_HERO_TABLE}
          alt="Imagen referencial de una mesa con pollo a la brasa, lomo saltado y alitas"
          fill
          sizes="(max-width: 1439px) 100vw, 1440px"
          preload
          onLoad={() => setImageLoaded(true)}
          className="object-cover object-[center_48%]"
        />
      </div>
      <figcaption className="absolute right-4 bottom-3 rounded-field bg-brand-ink px-2 py-1 text-xs text-brand-surface">Imagen referencial</figcaption>
    </figure>
  );
}
