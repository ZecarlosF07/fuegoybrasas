import Link from "next/link";
import { redirect } from "next/navigation";

import { buttonClasses } from "@/components/ui/button-classes";
import { ActivateCard } from "@/features/loyalty/components/activate-card";
import { getCardAccessSettings } from "@/features/loyalty/server/access-settings";
import { getLoyaltyOffer, getMyCard } from "@/features/loyalty/server/read";

export const dynamic = "force-dynamic";
export const metadata = { title: "Crear tarjeta | Fuego y Brasas", robots: { index: false, follow: false } };

export default async function CreateCardPage() {
  const card = await getMyCard();
  if (card.ok) redirect("/mi-tarjeta");
  const offer = await getLoyaltyOffer();
  return <>
    {offer.ok ? <ActivateCard offer={offer.data} accessReady={getCardAccessSettings().ready} /> : <section className="space-y-3 rounded-card border border-brand-border bg-brand-surface p-4 md:p-6">
      <h1 className="font-brand text-brand-mobile font-bold">Crear mi tarjeta</h1>
      <p role="alert">{offer.error.message}</p>
    </section>}
    <Link className={`${buttonClasses("secondary")} w-full`} href="/mi-tarjeta/acceso">Volver a iniciar sesión</Link>
  </>;
}
