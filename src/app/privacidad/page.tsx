import Link from "next/link";

import { CatalogShell } from "@/features/catalog/components/catalog-shell";
import { getCardAccessSettings } from "@/features/loyalty/server/access-settings";

export const dynamic = "force-dynamic";
export const metadata = { title: "Uso de tus datos | Fuego y Brasas" };
export default function PrivacyPage() {
  return <CatalogShell showCartDock={false}><main id="contenido" tabIndex={-1} className="mx-auto max-w-3xl space-y-6 px-4 py-8 focus:outline-none">
    <h1 className="font-brand text-3xl font-bold">Uso de tus datos</h1>
    {!getCardAccessSettings().ready && <p role="status">Propuesta para revisión del negocio. Faltan aprobar el aviso y los plazos de conservación antes del lanzamiento de la tarjeta.</p>}
    <section className="space-y-4"><h2 className="text-xl font-bold">Tu tarjeta</h2><p>La tarjeta usa un apodo y un celular declarado. Inicias sesión con el celular y un PIN de seis dígitos, sin SMS. El sistema guarda una huella del PIN y limita los intentos fallidos. El perfil conserva tu aceptación de las condiciones y las indicaciones que elijas guardar. El personal autorizado puede localizarte por el celular para registrar visitas o canjes.</p>
      <p>El acceso de este dispositivo dura hasta un año y se invalida al cerrar sesión. Si ya tenías una tarjeta, puedes usar tu acceso anterior para configurar el PIN e invalidar el enlace anterior. El vencimiento de una sesión no afecta tus sellos ni premios.</p>
      <p>Las indicaciones frecuentes se pueden editar o borrar. No inferimos tus preferencias desde ventas ni guardamos un historial de platos comprados. La tarjeta no activa publicidad automática.</p></section>
    <section className="space-y-4"><h2 className="text-xl font-bold">Tu pedido invitado</h2><p>Los productos y cantidades del borrador se conservan en este dispositivo. Las indicaciones opcionales del pedido se conservan en la sesión del navegador. Las solicitudes preparadas no se almacenan en Supabase. Cuando continúas por WhatsApp, decides enviar el mensaje y coordinar allí la entrega y el costo de envío.</p>
      <p>Cerrar sesión elimina la vista privada y el formulario sensible, conservando los productos del borrador. Si se pierden indicaciones, el pedido requiere revisión expresa.</p>
      <p>Para mejorar la carta, contamos por día las unidades agregadas de cada plato y los intentos de abrir WhatsApp. Estos contadores no incluyen teléfonos, notas, métodos de pago ni identificadores del cliente.</p></section>
    <section className="space-y-4"><h2 className="text-xl font-bold">Revisión de datos</h2><p>Los movimientos y registros de operación se conservan para revisar duplicados y errores. La aplicación conserva los clientes y sus tarjetas. Los plazos y el procedimiento para solicitudes de datos están pendientes de aprobación del negocio.</p>
      <p>Solicita atención al responsable de Fuego y Brasas. Esta información describe el funcionamiento previsto y no afirma una certificación legal.</p></section>
    <Link className="inline-flex min-h-12 items-center text-brand-action underline" href="/condiciones-tarjeta">Condiciones de la tarjeta</Link>
    <Link className="inline-flex min-h-12 items-center text-brand-action underline" href="/">Volver a la carta</Link>
  </main></CatalogShell>;
}
