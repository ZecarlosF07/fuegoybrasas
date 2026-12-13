import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { CatalogRecovery } from "@/features/catalog/components/catalog-recovery";
import { CatalogShell } from "@/features/catalog/components/catalog-shell";
import { ProductDetail } from "@/features/catalog/components/product-detail";
import { CATALOG_CATEGORY_PARAM, CATALOG_SEARCH_PARAM } from "@/features/catalog/constants";
import { CATALOG_HERO_TABLE_WIDE } from "@/features/catalog/media";
import { readCatalogForPage } from "@/features/catalog/server/read";
import { catalogSearchQuery, productDescription, productImageUrl, selectedCategorySlug } from "@/features/catalog/services/presentation";
import { catalogSlugSchema } from "@/features/catalog/validation/schemas";
import { getPublicEnvironment } from "@/lib/env/public";
import { getPublicRobots } from "@/lib/server/indexing";

export const dynamic = "force-dynamic";
export async function generateMetadata({ params }: PageProps<"/productos/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const result = await readCatalogForPage();
  const item = result.ok ? result.data.items.find((entry) => entry.slug === slug) : null;
  if (!item) return { title: "Producto no disponible | Fuego y Brasas", robots: { index: false, follow: false } };
  const title = `${item.name} | Fuego y Brasas`;
  const description = productDescription(item);
  const url = `/productos/${item.slug}`;
  const photo = productImageUrl(item, getPublicEnvironment().NEXT_PUBLIC_SUPABASE_URL);
  const image = { url: photo ?? CATALOG_HERO_TABLE_WIDE, alt: photo ? item.name : "Mesa referencial de Fuego y Brasas" };
  return { title, description, robots: getPublicRobots(), alternates: { canonical: url },
    openGraph: { title, description, url, siteName: "Fuego y Brasas", locale: "es_PE", images: [image] },
    twitter: { card: "summary_large_image", title, description, images: [image] },
  };
}
export default async function ProductPage({ params, searchParams }: PageProps<"/productos/[slug]">) {
  const { slug } = await params;
  if (!catalogSlugSchema.safeParse(slug).success) notFound();
  const query = await searchParams;
  const requestedCategory = query[CATALOG_CATEGORY_PARAM];
  const categorySlug = typeof requestedCategory === "string" ? requestedCategory : "todas";
  const search = catalogSearchQuery(query[CATALOG_SEARCH_PARAM]);
  const result = await readCatalogForPage();
  if (!result.ok) return <CatalogShell><CatalogRecovery message={result.error.message} productSlug={slug} selectedSlug={categorySlug} search={search} /></CatalogShell>;
  const item = result.data.items.find((entry) => entry.slug === slug);
  const category = result.data.categories.find((entry) => entry.id === item?.categoryId);
  if (!item || !category) notFound();
  const selectedSlug = selectedCategorySlug(result.data, categorySlug);
  return <CatalogShell><ProductDetail item={item} category={category} catalog={result.data} selectedSlug={selectedSlug} search={search} /></CatalogShell>;
}
