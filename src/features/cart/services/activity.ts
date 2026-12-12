import type { OrderActivity } from "../types/activity";

export function sendOrderActivity(activity: OrderActivity) {
  void fetch("/api/cart/activity", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(activity),
    credentials: "omit",
    keepalive: true,
    referrerPolicy: "no-referrer",
  }).then((response) => {
    if (!response.ok) console.warn("No se pudo registrar la actividad del pedido.");
  }).catch(() => console.warn("No se pudo conectar para registrar la actividad del pedido."));
}
