import "server-only";

import { CartFlow } from "../components/cart-flow";
import { CartPageRecovery } from "../components/cart-page-recovery";
import { CatalogShell } from "@/features/catalog/components/catalog-shell";
import { readCatalogForPage } from "@/features/catalog/server/read";

export async function renderCartPage() {
  const result = await readCatalogForPage();
  return <CatalogShell showCartDock={false}>{result.ok ? <CartFlow catalog={result.data} /> : <CartPageRecovery message="No pudimos leer la carta. Tu borrador sigue en este dispositivo. Vuelve a intentar cuando se recupere la conexión." />}</CatalogShell>;
}
