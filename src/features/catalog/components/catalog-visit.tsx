import { businessStatus } from "../services/business-status";
import { publicVisitLocation } from "../services/location";
import type { CatalogProps } from "../types/catalog";
import { buttonClasses } from "@/components/ui/button-classes";

const VISIT_STATUS_LABELS = {
  open: "Abierto ahora",
  closed: "Fuera del horario de atención",
  unknown: "Consulta el horario con el local.",
};
const VISIT_DAYS = ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado", "Domingo"];

export function CatalogVisit({ catalog }: CatalogProps) {
  const { configuration, serverNow } = catalog;
  const { address, directionsUrl, mapUrl } = publicVisitLocation(configuration);
  const status = businessStatus(configuration, serverNow);
  const periods = configuration.scheduleConfirmed ? configuration.openingPeriods.toSorted((first, second) => first.day - second.day || first.opensAt.localeCompare(second.opensAt)) : [];
  const firstPeriod = periods[0];
  const dailyPeriod = firstPeriod && periods.length === VISIT_DAYS.length && periods.every((period, index) =>
    period.day === index + 1 && period.opensAt === firstPeriod.opensAt && period.closesAt === firstPeriod.closesAt && period.closesNextDay === firstPeriod.closesNextDay) ? firstPeriod : null;

  return (
    <section id="visitanos" tabIndex={-1} aria-labelledby="visitanos-titulo" className={`mt-12 grid scroll-mt-6 overflow-hidden rounded-card border border-brand-border bg-brand-surface ${mapUrl ? "md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]" : ""}`}>
      <div className="flex flex-col items-start justify-center gap-3 p-5 sm:p-6 lg:p-8">
        <h2 id="visitanos-titulo" className="font-brand text-section-mobile font-semibold md:text-section-desktop">Visítanos en Parcona</h2>
        <p className="font-semibold">{address ?? "Parcona, Ica"}</p>
        <p className="text-sm text-brand-muted">{VISIT_STATUS_LABELS[status]}</p>
        {dailyPeriod ? <p className="text-sm">Todos los días · {dailyPeriod.opensAt} a {dailyPeriod.closesAt}{dailyPeriod.closesNextDay && " del día siguiente"}</p> : periods.length > 0 && <details className="w-full rounded-field border border-brand-border">
          <summary className="min-h-12 cursor-pointer px-3 py-3 font-semibold text-brand-action focus-visible:outline-2 focus-visible:outline-brand-action">Ver horarios de atención</summary>
          <ul className="space-y-2 px-3 pb-3 text-sm text-brand-muted">{periods.map((period) => <li key={`${period.day}-${period.opensAt}`}>
            <strong>{VISIT_DAYS[period.day - 1]}</strong> · {period.opensAt} a {period.closesAt}{period.closesNextDay && " del día siguiente"}
          </li>)}</ul>
        </details>}
        {directionsUrl && <a href={directionsUrl} target="_blank" rel="noopener noreferrer" className={`${buttonClasses("primary")} mt-1 gap-2 max-sm:w-full`}>
          Cómo llegar en Google Maps <span aria-hidden="true">↗</span>
        </a>}
      </div>
      {mapUrl && <iframe src={mapUrl} title="Mapa de ubicación de Fuego y Brasas en Parcona" loading="lazy" referrerPolicy="no-referrer" className="block min-h-64 w-full border-t border-brand-border bg-brand-subtle md:h-full md:min-h-72 md:border-t-0 md:border-l lg:min-h-80" />}
    </section>
  );
}
