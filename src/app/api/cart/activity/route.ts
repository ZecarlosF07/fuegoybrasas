import { recordOrderActivity } from "@/features/cart/server/activity";
import { orderActivitySchema } from "@/features/cart/validation/activity";
import { BodyError, readBoundedBody } from "@/lib/server/request-body";
import { hasExpectedOrigin } from "@/lib/server/request-origin";

const MAX_BODY_BYTES = 256;
const BODY_TIMEOUT_MS = 3000;

export async function POST(request: Request) {
  const headers = { "Cache-Control": "no-store" };
  try {
    if (!hasExpectedOrigin(request)) return new Response(null, { status: 403, headers });
    if (request.headers.get("content-type")?.split(";")[0] !== "application/json") {
      return new Response(null, { status: 415, headers });
    }
    const bytes = await readBoundedBody(request, MAX_BODY_BYTES, BODY_TIMEOUT_MS);
    const activity = orderActivitySchema.safeParse(JSON.parse(new TextDecoder().decode(bytes)));
    if (!activity.success) return new Response(null, { status: 400, headers });
    await recordOrderActivity(activity.data);
    return new Response(null, { status: 204, headers });
  } catch (error) {
    if (error instanceof BodyError) return new Response(null, { status: error.status, headers });
    if (error instanceof SyntaxError) return new Response(null, { status: 400, headers });
    console.error(JSON.stringify({ event: "cart_activity_write_failed", status: 503 }));
    return new Response(null, { status: 503, headers });
  }
}
