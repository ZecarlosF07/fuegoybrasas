"use client";

import { useBusinessHours } from "../hooks/use-business-hours";
import type { CatalogProps } from "../types/catalog";

export function VisitStatus({ catalog }: CatalogProps) {
  const { status, opening } = useBusinessHours(catalog);
  if (status === "unknown") return <span>Consulta el horario con el local.</span>;
  if (status === "open") return <span>Abierto ahora</span>;
  return <span>Fuera del horario de atención{opening && " · " + opening}</span>;
}
