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
      <picture data-hero-photo className="absolute inset-0 block motion-safe:scale-[1.07] motion-safe:group-data-[image-loaded=true]:scale-100 motion-safe:group-data-[image-loaded=true]:animate-hero-arrival">
        <source media="(min-width: 48rem)" srcSet={desktopImage.srcSet} sizes={desktopImage.sizes} />
        {/* Next.js supplies the optimized image props for this art-directed picture. */}
        <img
          {...mobileImage}
          alt={IMAGE_ALT}
          ref={markCachedImage}
          onLoad={() => setImageLoaded(true)}
          className="size-full object-cover object-[center_18%] md:object-center"
        />
      </picture>
      <div aria-hidden="true" className="absolute inset-0 bg-linear-to-t from-brand-action-hover/85 via-brand-ink/35 to-transparent md:bg-radial-[ellipse_at_center] md:from-brand-ink/55 md:via-brand-ink/30 md:to-transparent" />
    </figure>
  );
}
