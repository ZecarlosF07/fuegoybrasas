import "server-only";

import type { EnvironmentInput } from "@/lib/env/types/environment";

const OFFICIAL_SITE = "https://fuegoybrasas.vercel.app";

export function publicIndexingAllowed(environment: EnvironmentInput) {
  if (environment.APP_DEPLOYMENT_TARGET !== "production" || environment.APP_INDEXING_PAUSED === "true") return false;
  if (environment.VERCEL_ENV) {
    return environment.VERCEL_ENV === "production" && environment.APP_SITE_URL?.replace(/\/$/, "") === OFFICIAL_SITE;
  }
  return environment.APP_INDEXING_ENABLED === "true";
}

export function getPublicRobots() {
  const allowed = publicIndexingAllowed(process.env);
  return { index: allowed, follow: allowed };
}
