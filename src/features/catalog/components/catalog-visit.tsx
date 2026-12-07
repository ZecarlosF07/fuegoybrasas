import { businessStatus } from "../services/business-status";
import { publicVisitLocation } from "../services/location";
import type { CatalogProps } from "../types/catalog";
import { buttonClasses } from "@/components/ui/button-classes";

const VISIT_STATUS_LABELS = {
  open: "Abierto ahora",
  closed: "Fuera del horario de atención",
  unknown: "Consulta el horario con el local.",
};

export function CatalogVisit({ catalog }: CatalogProps) {
  const { configuration, serverNow } = catalog;
  const { address, directionsUrl, mapUrl } = publicVisitLocation(configuration);
  const status = businessStatus(configuration, serverNow);

  return (
    <section id="visitanos" tabIndex={-1} aria-labelledby="visitanos-titulo" className={`mt-12 grid scroll-mt-6 overflow-hidden rounded-card border border-brand-border bg-brand-surface ${mapUrl ? "md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]" : ""}`}>
      <div className="flex flex-col items-start justify-center gap-3 p-5 sm:p-6 lg:p-8">
        <h2 id="visitanos-titulo" className="font-brand text-section-mobile font-semibold md:text-section-desktop">Visítanos en Parcona</h2>
        <p className="font-semibold">{address ?? "Parcona, Ica"}</p>
        <p className="text-sm text-brand-muted">{VISIT_STATUS_LABELS[status]}</p>
        {directionsUrl && <a href={directionsUrl} target="_blank" rel="noopener noreferrer" className={`${buttonClasses("primary")} mt-1 gap-2 max-sm:w-full`}>
          Cómo llegar en Google Maps <span aria-hidden="true">↗</span>
        </a>}
      </div>
      {mapUrl && <iframe src={mapUrl} title="Mapa de ubicación de Fuego y Brasas en Parcona" loading="lazy" referrerPolicy="no-referrer" className="block min-h-64 w-full border-t border-brand-border bg-brand-subtle md:h-full md:min-h-72 md:border-t-0 md:border-l lg:min-h-80" />}
    </section>
  );
}
