"use client";

import Image from "next/image";
import { useCallback, useState } from "react";

export function CatalogHeroScene() {
  const [loaded, setLoaded] = useState(false);
  const markCached = useCallback((image: HTMLImageElement | null) => {
    if (image?.complete && image.naturalWidth > 0) setLoaded(true);
  }, []);

  return (
    <figure data-image-loaded={loaded} className="group relative mx-auto aspect-4/3 w-[min(84vw,34svh)] md:col-start-2 md:row-start-1 md:w-full">
      <div aria-hidden="true" className="absolute top-1/2 left-1/2 aspect-square w-[115%] -translate-1/2 rounded-full bg-radial from-brand-primary/60 via-brand-primary/15 to-transparent to-70%" />
      <div data-hero-scroll className="absolute inset-0 motion-safe:supports-[animation-timeline:view()]:animate-hero-scroll motion-safe:supports-[animation-timeline:view()]:[animation-timeline:view()] motion-safe:supports-[animation-timeline:view()]:[animation-range:exit_0%_exit_100%]">
        <svg aria-hidden="true" viewBox="0 0 400 300" className="absolute inset-0 size-full overflow-visible fill-brand-primary">
          <path d="M28 84 -6 71Q-11 63 -2 62ZM36 68 8 41Q6 33 15 35ZM46 50 34 17Q36 9 43 15Z" />
          <path d="M354 230 389 246Q395 255 384 254ZM340 244 362 279Q359 287 353 282ZM323 254 330 288Q326 296 321 291Z" />
        </svg>
        <div data-hero-photo className="absolute inset-0 motion-safe:group-data-[image-loaded=true]:animate-hero-arrival">
          <Image src="/images/menu/hero-pollo-a-la-brasa.webp" alt="Imagen referencial de pollo a la brasa con papas fritas"
            fill sizes="(min-width: 1200px) 640px, (min-width: 768px) 55vw, 84vw" loading="eager" fetchPriority="high"
            ref={markCached} onLoad={() => setLoaded(true)}
            className="object-contain drop-shadow-2xl motion-safe:transition-transform motion-safe:duration-500 motion-safe:group-hover:-rotate-3 motion-safe:group-hover:scale-105" />
        </div>
      </div>
    </figure>
  );
}
