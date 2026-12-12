import { z } from "zod";

import { CART_MAX_QUANTITY } from "../constants";

export const orderActivitySchema = z.discriminatedUnion("event", [
  z.strictObject({ event: z.literal("cart_add"), itemId: z.uuid(), units: z.number().int().min(1).max(CART_MAX_QUANTITY) }),
  z.strictObject({ event: z.literal("whatsapp_attempt") }),
]);
