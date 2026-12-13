import Image from "next/image";

import type { PhotoProps } from "../types/catalog-admin";
import { CATALOG_REFERENCE_IMAGES } from "@/features/catalog/media";
import { getPublicEnvironment } from "@/lib/env/public";

export function ItemPhoto({ path, slug, small }: PhotoProps) {
  const fallback = typeof slug === "string" && Object.hasOwn(CATALOG_REFERENCE_IMAGES, slug) ? CATALOG_REFERENCE_IMAGES[slug] : null;
  const src = path ? getPublicEnvironment().NEXT_PUBLIC_SUPABASE_URL + "/storage/v1/object/public/catalog-media/" + path
    : fallback ? "/images/menu/" + fallback + ".webp" : null;
  if (!src) return <span className="grid h-full place-items-center rounded-field bg-brand-subtle text-center text-sm text-brand-muted">Sin foto</span>;
  return <Image src={src} alt={path ? "Foto del producto" : "Imagen referencial"} fill sizes={small ? "64px" : "(max-width: 768px) 85vw, 360px"} className="rounded-field object-cover" />;
}
