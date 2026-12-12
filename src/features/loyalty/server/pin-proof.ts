import { createHmac } from "node:crypto";
import "server-only";

export function cardPinProof(pin: string) {
  const secret = process.env.STAFF_AUTH_FLOW_SECRET;
  if (!secret || secret.length < 32) throw new Error("Falta la configuración privada para el PIN.");
  return createHmac("sha256", secret).update(`fyb:loyalty-pin:v1:${pin}`).digest("hex");
}
