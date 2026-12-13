import { readCatalog } from "@/features/catalog/server/read";
import { getSiteEnvironment } from "@/lib/env/server";
import { publicIndexingAllowed } from "@/lib/server/indexing";

export const dynamic = "force-dynamic";

export async function GET() {
  const paths: string[] = [];
  if (publicIndexingAllowed(process.env)) {
    const catalog = await readCatalog();
    if (!catalog.ok) return new Response(null, {
      status: 503, headers: { "Cache-Control": "no-store", "Retry-After": "300" },
    });
    paths.push("/", ...catalog.data.items.map(({ slug }) => `/productos/${slug}`));
  }
  const urls = paths.map((path) => {
    const url = new URL(path, getSiteEnvironment().APP_SITE_URL);
    return `<url><loc>${url.href}</loc></url>`;
  });
  return new Response(`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls.join("")}</urlset>`, {
    headers: { "Content-Type": "application/xml; charset=utf-8", "Cache-Control": "no-store" },
  });
}
