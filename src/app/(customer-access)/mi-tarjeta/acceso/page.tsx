import Link from "next/link";

import { buttonClasses } from "@/components/ui/button-classes";
import { SignOut } from "@/features/identity/components/sign-out";
import { OpenCardLink } from "@/features/loyalty/components/card-link";
import { getLoyaltyOffer, getMyCard } from "@/features/loyalty/server/read";

export const dynamic = "force-dynamic";
export const metadata = { title: "Mi tarjeta | Fuego y Brasas", robots: { index: false, follow: false } };
export default async function CustomerAccessPage() {
  const card = await getMyCard();
  const offer = card.ok ? null : await getLoyaltyOffer();
  return <OpenCardLink hasCard={card.ok} offer={offer?.ok ? offer.data : undefined}>
      {card.ok && <section className="space-y-4 rounded-card border border-brand-border bg-brand-surface p-4 md:p-6">
        <h1 className="font-brand text-brand-mobile font-bold">Tu tarjeta está guardada</h1>
        <p className="text-brand-muted">Consulta tus sellos y premios desde este dispositivo.</p>
        <div className="flex flex-wrap gap-2"><Link className={buttonClasses("primary")} href="/mi-tarjeta">Ver mi tarjeta</Link><SignOut audience="customer" /></div>
      </section>}
  </OpenCardLink>;
}
