import { act, renderHook } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";

import { useBusinessHours } from "./use-business-hours";
import { catalogFixture } from "../tests/fixtures";

afterEach(() => { vi.useRealTimers(); });

it("abre y cierra sin recargar y sincroniza al recuperar foco", () => {
  vi.useFakeTimers();
  const configuration = { ...catalogFixture.configuration, scheduleConfirmed: true,
    openingPeriods: [{ day: 4, opensAt: "12:00", closesAt: "23:00", closesNextDay: false }] };
  const { result } = renderHook(() => useBusinessHours({ ...catalogFixture, configuration, serverNow: "2026-10-08T16:59:59Z" }));
  expect(result.current.status).toBe("closed");
  act(() => vi.advanceTimersByTime(1000));
  expect(result.current.status).toBe("open");
  vi.setSystemTime(Date.now() + 11 * 3600_000);
  act(() => { window.dispatchEvent(new Event("focus")); });
  expect(result.current.status).toBe("closed");
});
