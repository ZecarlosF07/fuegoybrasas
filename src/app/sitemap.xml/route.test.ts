import { expect, it, vi } from "vitest";

import { GET } from "./route";
import { catalogFixture } from "@/features/catalog/tests/fixtures";

const mocks = vi.hoisted(() => ({ read: vi.fn(), allowed: vi.fn() }));
vi.mock("@/features/catalog/server/read", () => ({ readCatalog: mocks.read }));
vi.mock("@/lib/env/server", () => ({ getSiteEnvironment: () => ({ APP_SITE_URL: "https://example.org" }) }));
vi.mock("@/lib/server/indexing", () => ({ publicIndexingAllowed: mocks.allowed }));

it("no confunde una caída con una carta vacía o indexación pausada", async () => {
  mocks.allowed.mockReturnValueOnce(false).mockReturnValue(true);
  expect(await (await GET()).text()).not.toContain("<loc>");
  expect(mocks.read).not.toHaveBeenCalled();
  mocks.read.mockResolvedValueOnce({ ok: false });
  const error = await GET();
  expect(error.status).toBe(503);
  expect(error.headers.get("Retry-After")).toBe("300");
  mocks.read.mockResolvedValueOnce({ ok: true, data: { items: [] } });
  expect(await (await GET()).text()).toContain("<loc>https://example.org/</loc>");
  mocks.read.mockResolvedValueOnce({ ok: true, data: catalogFixture });
  expect(await (await GET()).text()).toContain("/productos/gran-promocion");
});
