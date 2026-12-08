import Link from "next/link";

import { buttonClasses } from "@/components/ui/button-classes";
import { CatalogShell } from "@/features/catalog/components/catalog-shell";
import { SignOut } from "@/features/identity/components/sign-out";
import { ActivateCard } from "@/features/loyalty/components/activate-card";
import { OpenCardLink } from "@/features/loyalty/components/card-link";
import { getCardAccessSettings } from "@/features/loyalty/server/access-settings";
import { getLoyaltyOffer, getMyCard } from "@/features/loyalty/server/read";

export const dynamic = "force-dynamic";
export const metadata = { title: "Mi tarjeta | Fuego y Brasas", robots: { index: false, follow: false } };
export default async function CustomerAccessPage() {
  const card = await getMyCard();
  const offer = !card.ok && ["AUTH_REQUIRED", "NOT_FOUND"].includes(card.error.code) ? await getLoyaltyOffer() : null;
  return <CatalogShell showCartDock={false}><main id="contenido" tabIndex={-1} className="mx-auto max-w-2xl space-y-4 px-4 py-6 focus:outline-none md:py-8">
    <OpenCardLink hasCard={card.ok}>
      {card.ok ? <section className="space-y-4 rounded-card border border-brand-border bg-brand-surface p-4 md:p-6">
        <h1 className="font-brand text-brand-mobile font-bold">Tu tarjeta está guardada</h1>
        <p className="text-brand-muted">Consulta tus sellos y premios desde este dispositivo.</p>
        <div className="flex flex-wrap gap-2"><Link className={buttonClasses("primary")} href="/mi-tarjeta">Ver mi tarjeta</Link><SignOut audience="customer" /></div>
      </section> : offer?.ok ? <ActivateCard offer={offer.data} accessReady={getCardAccessSettings().ready} /> : <>
        <h1 className="font-brand text-brand-mobile font-bold">Mi tarjeta</h1>
        <p role="alert">{(offer && !offer.ok ? offer.error.message : card.error.message)}</p>
      </>}
    </OpenCardLink>
  </main></CatalogShell>;
}
