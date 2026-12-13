import Link from "next/link";

import { filtered } from "../services/workspace";
import type { SummaryProps } from "../types/catalog-admin";
import { buttonClasses } from "@/components/ui/button-classes";

const counts = [["publicados","Publicados"],["agotados","Agotados"],["borradores","Borradores"],["fotos","Sin foto propia"],["pendientes","Por revisar"]];

export function CatalogSummary({ catalog }: SummaryProps) {
  return <section aria-label="Estado de la carta" className="space-y-4">
    <div className="flex flex-wrap items-center justify-between gap-3">
      <h1 className="font-brand text-3xl text-brand-action md:text-4xl">Panel del local</h1>
      <Link href="/administracion/carta" className={buttonClasses("primary")}>Administrar carta</Link>
    </div>
    {catalog ? <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 xl:grid-cols-5">
      {counts.map(([section,label]) => <Link key={section} href={"/administracion/carta?ver=" + section}
        className="rounded-card border border-brand-border bg-brand-surface p-4 font-semibold hover:border-brand-action focus-visible:outline-brand-action">
        <span className="block font-brand text-3xl text-brand-action">{filtered(catalog,section).length}</span>{label}
      </Link>)}
    </div> : <p>No se pudo consultar la carta.</p>}
    <p className="text-sm text-brand-muted">Los filtros pueden coincidir. Revisa contenido, habilitación, categoría, precio web y promociones pendientes.</p>
  </section>;
}
