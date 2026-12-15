import { CatalogSummary } from "@/features/catalog-admin/components/catalog-summary";
import { getAdminCatalogAction } from "@/features/catalog-admin/server/actions";
import { LoyaltyDashboard } from "@/features/management/components/dashboard";
import { WeeklyOrderActivity } from "@/features/management/components/weekly-order-activity";
import { getCustomers, getDashboard, getWeeklyOrderActivity } from "@/features/management/server/reads";
import { defaultPeriod } from "@/features/management/services/dates";
import { requireStaffPage } from "@/features/staff/server/access";

export const metadata = { title: "Panel del local | Fuego y Brasas", robots: { index: false, follow: false } };

export default async function AdministrationPage() {
  const access = await requireStaffPage(true);
  if (!access.ok) return <p role="alert">{access.error.message}</p>;
  const period=defaultPeriod();
  const [today,dashboard, customers, activity, catalog] = await Promise.all([getDashboard({from:period.until,until:period.until}),getDashboard(period), getCustomers({}), getWeeklyOrderActivity(), getAdminCatalogAction(false)]);
  const denied = [today,dashboard, customers, activity, catalog].some((result) => !result.ok &&
    (result.error.code === "AUTH_REQUIRED" || result.error.code === "FORBIDDEN"));
  if (denied) return <p role="alert">Verifica tu acceso al panel e inicia sesión de nuevo.</p>;
  return <div className="space-y-5">
    <CatalogSummary catalog={catalog.ok ? catalog.data : null} />
    <section className="space-y-2" aria-label="Actividad de hoy">
      <h2 className="font-brand text-2xl text-brand-action">Hoy en el local</h2>
      {today.ok ? <div className="grid grid-cols-3 gap-2">
        {[["Sellos registrados",today.data.creditedVisits],["Premios ganados",today.data.issuedRewards],["Canjes",today.data.registeredRedemptions]].map(([label,total])=>
          <div key={label} className="rounded-field bg-brand-subtle p-2 text-sm"><strong className="block text-2xl tabular-nums">{total}</strong>{label}</div>)}
      </div>:<p>La actividad de hoy no está disponible.</p>}
    </section>
    <WeeklyOrderActivity activity={activity.ok ? activity.data : null} openIncidents={dashboard.ok ? dashboard.data.openIncidents : null} />
    <LoyaltyDashboard initial={dashboard.ok ? dashboard.data : null} customers={customers.ok ? customers.data : null} />
  </div>;
}
