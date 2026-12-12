import type { z } from "zod";

import type { orderActivitySchema } from "../validation/activity";

export type OrderActivity = z.infer<typeof orderActivitySchema>;
