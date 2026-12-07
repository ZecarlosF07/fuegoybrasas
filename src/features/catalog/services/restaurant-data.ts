import { publicVisitLocation } from "./location";
import type { CatalogConfiguration } from "../types/catalog";

const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

export function restaurantData(configuration: CatalogConfiguration, siteUrl: string) {
  const { address, directionsUrl } = publicVisitLocation(configuration);
  if (!address) return null;
  const periods = configuration.scheduleConfirmed ? configuration.openingPeriods : [];

  return {
    "@context": "https://schema.org",
    "@type": "Restaurant",
    name: configuration.displayName,
    url: siteUrl,
    hasMenu: new URL("/#carta", siteUrl).href,
    address: { "@type": "PostalAddress", streetAddress: address, addressLocality: "Parcona", addressRegion: "Ica", addressCountry: "PE" },
    ...(directionsUrl && { hasMap: directionsUrl }),
    ...(periods.length > 0 && { openingHoursSpecification: periods.map(({ day, opensAt, closesAt }) => ({
      "@type": "OpeningHoursSpecification", dayOfWeek: `https://schema.org/${DAYS[day - 1]}`, opens: opensAt, closes: closesAt,
    })) }),
  };
}
