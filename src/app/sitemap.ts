import type { MetadataRoute } from "next";

import { readCatalog } from "@/features/catalog/server/read";
import { getSiteEnvironment } from "@/lib/env/server";
import { publicIndexingAllowed } from "@/lib/server/indexing";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  if (!publicIndexingAllowed(process.env)) return [];
  const origin = getSiteEnvironment().APP_SITE_URL;
  const catalog = await readCatalog();
  const paths = ["/", ...(catalog.ok ? catalog.data.items.map(({ slug }) => `/productos/${slug}`) : [])];
  return paths.map((path) => ({ url: new URL(path, origin).href }));
}
