"use client";

import Image from "next/image";
import { useState } from "react";

import { resolveCatalogMedia } from "../services/media";
import type { ProductImageProps } from "../types/catalog";
import { getPublicEnvironment } from "@/lib/env/public";

export function ProductImage({ item, large = false, thumbnail = false }: ProductImageProps) {
  const [failedUrl, setFailedUrl] = useState<string | null>(null);
  const media = item ? resolveCatalogMedia(item, getPublicEnvironment().NEXT_PUBLIC_SUPABASE_URL) : null;
  const showImage = media && failedUrl !== media.src;
  const frame = thumbnail ? "size-16 shrink-0 rounded-field md:size-20" : `aspect-4/3 ${large ? "rounded-card" : ""}`;
  const sizes = thumbnail ? "(max-width: 767px) 64px, 80px" : large ? "(max-width: 767px) 100vw, 50vw" : "(max-width: 767px) 100vw, (max-width: 1023px) 50vw, 33vw";
  return (
    <figure className={`relative flex items-center justify-center overflow-hidden ${media || thumbnail ? frame : "min-h-16 rounded-field bg-brand-subtle py-3"} ${showImage ? "bg-brand-ink" : "bg-brand-subtle"}`}>
      {showImage ? (
        <>
          <Image src={media.src} alt={media.alt} fill preload={large} sizes={sizes}
            className={thumbnail ? "object-cover" : "object-contain motion-safe:transition-transform motion-safe:duration-panel motion-safe:ease-out motion-safe:group-hover/detail:scale-[1.025]"} onError={() => setFailedUrl(media.src)} />
        </>
      ) : (
        <div className={`flex items-center text-brand-muted ${thumbnail ? "" : "gap-2 px-4"}`}>
          <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className={thumbnail ? "size-5" : "size-8"}>
            <path d="M4 3v5a3 3 0 0 0 6 0V3M7 3v18M20 3c-4 1-5 5-5 9h5M20 3v18" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <span className={thumbnail ? "sr-only" : "text-sm"}>{media && failedUrl === media.src ? "Foto no disponible" : "Foto próximamente"}</span>
        </div>
      )}
    </figure>
  );
}
