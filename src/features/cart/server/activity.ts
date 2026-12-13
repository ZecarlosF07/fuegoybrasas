import "server-only";

import type { OrderActivity } from "../types/activity";
import { writeServerEvent } from "@/lib/server/telemetry";
import { createPrivilegedSupabaseClient } from "@/lib/supabase/admin";

export async function recordOrderActivity(activity: OrderActivity) {
  const args = activity.event === "cart_add"
    ? { p_event: activity.event, p_item_id: activity.itemId, p_units: activity.units }
    : { p_event: activity.event };
  const started = performance.now();
  let recorded = false;
  try {
    const { error } = await createPrivilegedSupabaseClient().rpc("record_order_activity", args);
    if (error) throw new Error("No se pudo actualizar la actividad agregada.");
    recorded = true;
  } finally {
    writeServerEvent({ operation: "cart.activity", requestId: crypto.randomUUID(),
      durationMs: performance.now() - started, outcome: recorded ? "success" : "failure" });
  }
}
