import type { CatalogConfiguration } from "../types/catalog";

const COORDINATE_PAIR = /^\s*(-?\d+(?:\.\d+)?)\s*,\s*(-?\d+(?:\.\d+)?)\s*$/;
const MAP_VIEW_RADIUS = 0.004;

function googleMapsUrl(value: string | null) {
  if (!value) return null;
  try {
    const url = new URL(value);
    if (url.protocol !== "https:" || url.username || url.password || url.port) return null;
    if (["maps.google.com", "maps.app.goo.gl"].includes(url.hostname)) return url;
    if (["google.com", "www.google.com"].includes(url.hostname) && /^\/maps(?:\/|$)/.test(url.pathname)) return url;
    return null;
  } catch {
    return null;
  }
}

function coordinates(url: URL) {
  const point = url.searchParams.get("destination") ?? url.searchParams.get("query") ?? url.searchParams.get("q");
  const match = point?.match(COORDINATE_PAIR);
  if (!match) return null;
  const latitude = Number(match[1]);
  const longitude = Number(match[2]);
  if (Math.abs(latitude) > 90 || Math.abs(longitude) > 180) return null;
  return { latitude, longitude };
}

export function publicVisitLocation({ address, locationVerified, mapsUrl }: CatalogConfiguration) {
  const publicAddress = locationVerified && address && !/ubicación confirmada en google maps/i.test(address) && !COORDINATE_PAIR.test(address) ? address : null;
  const googleUrl = locationVerified ? googleMapsUrl(mapsUrl) : null;
  const point = googleUrl ? coordinates(googleUrl) : null;
  if (!point) return { address: publicAddress, directionsUrl: googleUrl?.href ?? null, mapUrl: null };

  const { latitude, longitude } = point;
  const directions = new URL("https://www.google.com/maps/dir/");
  directions.search = new URLSearchParams({ api: "1", destination: `${latitude},${longitude}` }).toString();

  const map = new URL("https://www.openstreetmap.org/export/embed.html");
  const bounds = [longitude - MAP_VIEW_RADIUS, latitude - MAP_VIEW_RADIUS, longitude + MAP_VIEW_RADIUS, latitude + MAP_VIEW_RADIUS];
  map.search = new URLSearchParams({ bbox: bounds.map((edge) => edge.toFixed(6)).join(","), layer: "mapnik", marker: `${latitude},${longitude}` }).toString();
  return { address: publicAddress, directionsUrl: directions.href, mapUrl: map.href };
}
