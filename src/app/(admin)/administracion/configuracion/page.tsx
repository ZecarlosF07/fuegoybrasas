import { ConfigForm } from "@/features/business-config/components/config-form";
import { configSchema } from "@/features/business-config/validation/schemas";
import { getCardAccessSettings } from "@/features/loyalty/server/access-settings";
import { getPrograms } from "@/features/loyalty/server/read";
import { requireStaffPage } from "@/features/staff/server/access";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export const metadata = { title: "Configuración del negocio | Fuego y Brasas", robots: { index: false, follow: false } };

export default async function ConfigurationPage({searchParams}:{searchParams:Promise<{ver?:string}>}) {
  const {ver}=await searchParams;
  const access = await requireStaffPage(true);
  if (!access.ok) return <p role="alert">{access.error.message}</p>;
  const client = await createServerSupabaseClient();
  const response = await client.rpc("get_admin_config");
  const parsed = configSchema.safeParse(response.data);
  if (response.error || !parsed.success) return <p role="alert">No pudimos leer la configuración. Vuelve a intentar sin iniciar un guardado.</p>;
  const programs = await getPrograms();
  return <div className="space-y-4">
    <h1 className="font-brand text-3xl text-brand-action">Configuración del local</h1>
    <ConfigForm initial={parsed.data} actorUserId={access.data.authUserId}
      start={ver==="horarios"?"Horarios":ver==="pedidos"?"Pedidos":"Local"}
      program={programs.ok ? {initial:programs.data,actorUserId:access.data.authUserId,launchReady:getCardAccessSettings().ready} : undefined} />
  </div>;
}
