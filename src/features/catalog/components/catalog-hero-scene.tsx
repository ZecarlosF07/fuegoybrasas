"use client";

import { getImageProps } from "next/image";
import { useCallback, useState } from "react";

import { CATALOG_HERO_TABLE, CATALOG_HERO_TABLE_WIDE } from "../media";

const IMAGE_ALT = "Imagen referencial de una mesa con pollo a la brasa, lomo saltado y alitas";
const { props: mobileImage } = getImageProps({
  alt: IMAGE_ALT, src: CATALOG_HERO_TABLE, width: 768, height: 1152, sizes: "100vw", fetchPriority: "high",
});
const { props: desktopImage } = getImageProps({
  alt: IMAGE_ALT, src: CATALOG_HERO_TABLE_WIDE, width: 1536, height: 1024, sizes: "100vw", fetchPriority: "high",
});

export function CatalogHeroScene() {
  const [imageLoaded, setImageLoaded] = useState(false);
  const markCachedImage = useCallback((image: HTMLImageElement | null) => {
    if (image?.complete && image.naturalWidth > 0) setImageLoaded(true);
  }, []);

  return (
    <figure data-image-loaded={imageLoaded} className="group absolute inset-0 overflow-hidden bg-brand-action-hover">
      <picture data-hero-photo className="absolute inset-0 block motion-safe:group-data-[image-loaded=true]:animate-hero-arrival">
        <source media="(min-width: 48rem)" srcSet={desktopImage.srcSet} sizes={desktopImage.sizes} />
        {/* Next.js supplies the optimized image props for this art-directed picture. */}
        <img
          {...mobileImage}
          alt={IMAGE_ALT}
          ref={markCachedImage}
          onLoad={() => setImageLoaded(true)}
          className="size-full object-cover object-center"
        />
      </picture>
      <figcaption className="absolute right-4 bottom-3 rounded-field bg-brand-ink px-2 py-1 text-xs text-brand-surface md:right-6 md:bottom-4">Imagen referencial</figcaption>
    </figure>
  );
}
