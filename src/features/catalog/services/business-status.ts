import type { BusinessStatus, CatalogConfiguration } from "../types/catalog";
import { clockMinutes } from "@/features/business-config/services/schedule";

const MINUTES_PER_DAY = 1440;
const MINUTES_PER_WEEK = 7 * MINUTES_PER_DAY;
const ISO_DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
function minuteOfWeek(config: CatalogConfiguration, serverNow: string) {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: config.timezone, weekday: "short", hour: "2-digit", minute: "2-digit", hourCycle: "h23",
  }).formatToParts(new Date(serverNow));
  const part = (name: Intl.DateTimeFormatPartTypes) => parts.find((value) => value.type === name)?.value ?? "";
  return ISO_DAYS.indexOf(part("weekday")) * MINUTES_PER_DAY + Number(part("hour")) * 60 + Number(part("minute"));
}

export function nextOpening(config: CatalogConfiguration, serverNow: string) {
  if (!config.scheduleConfirmed || !config.openingPeriods.length) return null;
  const now = minuteOfWeek(config, serverNow);
  const next = config.openingPeriods.map((period) => {
    const start = (period.day - 1) * MINUTES_PER_DAY + clockMinutes(period.opensAt);
    return { period, start: start <= now ? start + MINUTES_PER_WEEK : start };
  }).sort((a, b) => a.start - b.start)[0];
  const days = Math.floor(next.start / MINUTES_PER_DAY) - Math.floor(now / MINUTES_PER_DAY);
  const day = ["lunes", "martes", "miércoles", "jueves", "viernes", "sábado", "domingo"][next.period.day - 1];
  return `Abrimos ${days === 0 ? "hoy" : days === 1 ? "mañana" : "el " + day} a las ${next.period.opensAt}`;
}

export function businessStatus(config: CatalogConfiguration, serverNow: string): BusinessStatus {
  if (!config.scheduleConfirmed) return "unknown";
  const now = minuteOfWeek(config, serverNow);
  const isOpen = config.openingPeriods.some((period) => {
    const start = (period.day - 1) * MINUTES_PER_DAY + clockMinutes(period.opensAt);
    const end = (period.day - 1 + Number(period.closesNextDay)) * MINUTES_PER_DAY + clockMinutes(period.closesAt);
    return [now, now + MINUTES_PER_WEEK].some((time) => time >= start && time < end);
  });
  return isOpen ? "open" : "closed";
}
