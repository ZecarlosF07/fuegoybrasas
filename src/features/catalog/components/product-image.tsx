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
    <figure className={`relative flex items-center justify-center overflow-hidden ${frame} ${showImage ? "bg-brand-ink" : thumbnail ? "bg-brand-subtle" : "bg-brand-bg"}`}>
      {showImage ? (
        <>
          <Image src={media.src} alt={media.alt} fill preload={large} sizes={sizes}
            className={thumbnail ? "object-cover" : "object-contain"} onError={() => setFailedUrl(media.src)} />
          {media.referential && <figcaption className={thumbnail ? "absolute inset-x-0 bottom-0 bg-brand-ink/90 px-0.5 py-0.5 text-center text-[10px] leading-3 text-brand-surface" : "absolute bottom-3 left-3 rounded-field bg-brand-ink/90 px-3 py-1 text-sm text-brand-surface"}>{thumbnail ? "Referencial" : "Imagen referencial"}</figcaption>}
        </>
      ) : (
        <div className={`flex flex-col items-center text-brand-muted ${thumbnail ? "" : "gap-3 px-4"}`}>
          <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className={thumbnail ? "size-5" : "size-8"}>
            <path d="M4 3v5a3 3 0 0 0 6 0V3M7 3v18M20 3c-4 1-5 5-5 9h5M20 3v18" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <span className={thumbnail ? "sr-only" : "text-sm"}>{media && failedUrl === media.src ? "Foto no disponible" : "Foto próximamente"}</span>
        </div>
      )}
    </figure>
  );
}
