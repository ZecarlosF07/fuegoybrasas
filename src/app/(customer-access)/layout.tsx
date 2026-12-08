import type { PropsWithChildren } from "react";

import { CatalogShell } from "@/features/catalog/components/catalog-shell";

export default function CustomerAccessLayout({ children }: PropsWithChildren) {
  return <CatalogShell showCartDock={false}>
    <main id="contenido" tabIndex={-1} className="mx-auto max-w-2xl space-y-4 px-4 py-6 focus:outline-none md:py-8">{children}</main>
  </CatalogShell>;
}
