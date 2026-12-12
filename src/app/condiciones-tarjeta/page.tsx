import Link from "next/link";

import { CatalogShell } from "@/features/catalog/components/catalog-shell";
import { LOYALTY_TERMS_VERSION } from "@/features/loyalty/constants";
import { getCardAccessSettings } from "@/features/loyalty/server/access-settings";

export const dynamic = "force-dynamic";
export const metadata = { title: "Condiciones de la tarjeta | Fuego y Brasas" };
export default function CardTermsPage() {
  return <CatalogShell showCartDock={false}><main id="contenido" tabIndex={-1} className="mx-auto max-w-3xl space-y-6 px-4 py-8 focus:outline-none">
    <h1 className="font-brand text-3xl font-bold">Condiciones de la tarjeta</h1>
    <p className="text-sm text-brand-muted">Versión {LOYALTY_TERMS_VERSION}</p>
    {!getCardAccessSettings().ready && <p role="status">Propuesta para revisión del negocio. La participación pública aún no está habilitada.</p>}
    <section className="space-y-4"><h2 className="text-xl font-bold">Participación opcional</h2><p>Puedes pedir como invitado. Creas tu tarjeta con un apodo, celular peruano, un PIN de seis dígitos y la aceptación de estas condiciones. Cada celular registrado corresponde a una tarjeta, que empieza sin sellos.</p>
      <p>Inicia sesión con tu celular y PIN, sin SMS. El dispositivo recuerda tu acceso hasta que cierres sesión o venza. Si ya tenías una tarjeta, abre tu acceso anterior para configurar el PIN.</p></section>
    <section className="space-y-4"><h2 className="text-xl font-bold">Visitas y premios</h2><p>Una visita presencial con compra pagada y pedido entregado genera un sello cuando el personal lo confirma. Varios platos en una visita cuentan como un sello. Abrir WhatsApp o cancelar antes de la entrega no genera un sello.</p>
      <p>Diez sellos generan un Mostrito de ⅛ con chaufa, papas fritas y ensalada. El premio se canjea en otra visita, que puede ser el mismo día, sin compra obligatoria. El canje no suma sello ni borra el avance del siguiente ciclo. El programa inicial no establece vencimiento de sellos o premios.</p>
      <p>Si el producto está agotado, el premio permanece disponible. La pausa del programa conserva tu progreso y premios, aunque impide nuevas acreditaciones y canjes.</p></section>
    <section className="space-y-4"><h2 className="text-xl font-bold">Revisión y atención</h2><p>El personal confirma la entrega física y registra los movimientos. Un error se revisa conservando el historial. Si un canje registrado finalmente no se entrega, el administrador puede restituir el premio tras comprobar lo sucedido y registrar el motivo en una incidencia.</p>
      <p>Puedes cambiar tu celular desde la tarjeta abierta y conservar el progreso y los premios. Si olvidas tu PIN, el administrador puede recuperar el acceso en el local tras verificar una referencia de compra y el historial. El restablecimiento invalida las sesiones anteriores. La aplicación conserva las tarjetas y el historial.</p></section>
    <Link className="inline-flex min-h-12 items-center text-brand-action underline" href="/privacidad">Leer el uso de tus datos</Link>
    <Link className="inline-flex min-h-12 items-center text-brand-action underline" href="/mi-tarjeta/acceso">Volver a mi tarjeta</Link>
  </main></CatalogShell>;
}
