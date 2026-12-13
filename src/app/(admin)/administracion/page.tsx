import { LoyaltyDashboard } from "@/features/management/components/dashboard";
import { WeeklyOrderActivity } from "@/features/management/components/weekly-order-activity";
import { getCustomers, getDashboard, getWeeklyOrderActivity } from "@/features/management/server/reads";
import { defaultPeriod } from "@/features/management/services/dates";
import { requireStaffPage } from "@/features/staff/server/access";

export const metadata = { title: "Resumen de fidelización | Fuego y Brasas", robots: { index: false, follow: false } };

export default async function AdministrationPage() {
  const access = await requireStaffPage(true);
  if (!access.ok) return <p role="alert">{access.error.message}</p>;
  const [dashboard, customers, activity] = await Promise.all([getDashboard(defaultPeriod()), getCustomers({}), getWeeklyOrderActivity()]);
  const denied = [dashboard, customers, activity].some((result) => !result.ok &&
    (result.error.code === "AUTH_REQUIRED" || result.error.code === "FORBIDDEN"));
  if (denied) return <p role="alert">Verifica tu acceso al panel e inicia sesión de nuevo.</p>;
  return <div className="space-y-8">
    <WeeklyOrderActivity activity={activity.ok ? activity.data : null} openIncidents={dashboard.ok ? dashboard.data.openIncidents : null} />
    <LoyaltyDashboard initial={dashboard.ok ? dashboard.data : null} customers={customers.ok ? customers.data : null} />
  </div>;
}
