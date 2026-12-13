"use client";

import { useEffect, useState } from "react";

import { businessStatus, nextOpening } from "../services/business-status";
import type { Catalog } from "../types/catalog";

const MINUTE = 60_000;

export function useBusinessHours({ configuration, serverNow }: Catalog) {
  const [clock, setClock] = useState({ origin: serverNow, now: serverNow });
  useEffect(() => {
    if (!configuration.scheduleConfirmed) return;
    const offset = Date.parse(serverNow) - Date.now();
    let timer: number;
    function update() {
      window.clearTimeout(timer);
      const now = Date.now() + offset;
      setClock({ origin: serverNow, now: new Date(now).toISOString() });
      timer = window.setTimeout(update, MINUTE - now % MINUTE);
    }
    timer = window.setTimeout(update, MINUTE - Date.parse(serverNow) % MINUTE);
    window.addEventListener("focus", update);
    document.addEventListener("visibilitychange", update);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("focus", update);
      document.removeEventListener("visibilitychange", update);
    };
  }, [serverNow, configuration.scheduleConfirmed]);
  const now = clock.origin === serverNow ? clock.now : serverNow;
  const status = businessStatus(configuration, now);
  const opening = status === "closed" ? nextOpening(configuration, now) : null;
  return { status, opening };
}
