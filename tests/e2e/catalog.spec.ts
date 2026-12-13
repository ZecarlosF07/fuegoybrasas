import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

import { cleanupCatalogE2E, E2E_CATEGORY_SLUG, E2E_DRAFT, E2E_IMAGE, E2E_SLUG, E2E_SOLD_OUT, prepareCatalogE2E } from "./catalog-fixture";
import { evidenceDirectory } from "./evidence";
import { catalogSchema } from "../../src/features/catalog/validation/schemas";

test.describe.configure({ mode: "serial" });
test.beforeAll(prepareCatalogE2E);
test.afterAll(cleanupCatalogE2E);
const screenshots = evidenceDirectory("h3/capturas");

test("carta, categorías y vuelta conservan contexto sin sesión", async ({ page, request }) => {
  const response = await request.get("/api/catalog");
  expect(response.status()).toBe(200);
  expect(response.headers()["cache-control"]).toContain("no-store");
  const body = await response.json();
  expect(body.ok).toBe(true);
  expect(catalogSchema.parse(body.data).items.some((item) => item.name === "Borrador confidencial H3")).toBe(false);
  await page.goto("/");
  await page.getByRole("navigation", { name: "Categorías de la carta" }).getByRole("link", { name: "Pruebas H3" }).click();
  await expect(page).toHaveURL(new RegExp(`categoria=${E2E_CATEGORY_SLUG}#carta$`));
  await expect(page.locator("#carta article")).toHaveCount(2);
  await expect(page.getByText("Precio por confirmar")).toBeVisible();
  await expect(page.getByText("Borrador confidencial H3")).toHaveCount(0);
  await page.getByRole("link", { name: "Ver detalle de Plato sintético H3, Porción sintética" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Plato sintético H3");
  await expect(page.getByRole("heading", { name: "Precio según modalidad" })).toHaveCount(0);
  await expect(page.getByLabel("Modalidad", { exact: true })).toHaveCount(0);
  await page.getByRole("link", { name: "Volver a la carta" }).click();
  await expect(page).toHaveURL(new RegExp(`categoria=${E2E_CATEGORY_SLUG}#plato-${E2E_SLUG}$`));
  await expect(page.locator(`#plato-${E2E_SLUG}`)).toBeFocused();
  await page.goBack();
  await expect(page).toHaveURL(new RegExp(`/productos/${E2E_SLUG}`));
});

test("promociones se activa y desactiva en el sitio sin perder foco, búsqueda ni historial", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/?buscar=pollo#carta");
  const filters = page.getByRole("navigation", { name: "Categorías de la carta" });
  const offers = filters.getByRole("link", { name: "Promociones" });
  const all = filters.getByRole("link", { name: "Toda la carta" });
  const results = page.locator("#resultados-carta");
  await expect(all).toHaveAttribute("aria-current", "true");
  await offers.scrollIntoViewIfNeeded();
  const position = await page.evaluate(() => window.scrollY);
  await offers.focus();
  await offers.press("Enter");
  await expect(offers).toHaveAttribute("aria-current", "true");
  await expect(offers).toBeFocused();
  await expect(page).toHaveURL(/\?categoria=promociones&buscar=pollo#carta$/);
  await expect(results.getByRole("region")).toHaveCount(1);
  await expect(results).toHaveCSS("transition-property", "opacity");
  await expect(offers.locator("[aria-hidden=true]")).toHaveCSS("animation-name", "category-line");
  await offers.press("Enter");
  await expect(all).toHaveAttribute("aria-current", "true");
  await expect(offers).toBeFocused();
  await expect(page).toHaveURL(/\?categoria=todas&buscar=pollo#carta$/);
  await expect.poll(() => results.getByRole("region").count()).toBeGreaterThan(1);
  await expect(page.getByRole("searchbox", { name: "Buscar un plato" })).toHaveValue("pollo");
  expect(await page.evaluate(() => window.scrollY)).toBe(position);
  await page.goBack();
  await expect(offers).toHaveAttribute("aria-current", "true");
  await page.goForward();
  await expect(all).toHaveAttribute("aria-current", "true");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await offers.click();
  await expect(offers).toHaveAttribute("aria-current", "true");
  await expect(results).toHaveCSS("transition-duration", "0s");
});

test("móvil muestra el filtro activo al abrir por enlace y permite ampliar la búsqueda", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 844 });
  await page.goto("/?categoria=alitas&buscar=lomo#carta");
  const filters = page.getByRole("navigation", { name: "Categorías de la carta" });
  const wings = filters.getByRole("link", { name: "Alitas", exact: true });
  await expect(wings).toHaveAttribute("aria-current", "true");
  await expect(wings).toBeInViewport({ ratio: 1 });
  await page.getByRole("link", { name: "Buscar en toda la carta" }).click();
  await expect(page).toHaveURL(/categoria=todas&buscar=lomo#carta$/);
  await expect(page.getByRole("searchbox", { name: "Buscar un plato" })).toHaveValue("lomo");
  await expect(page.getByRole("heading", { name: "Lomo saltado" })).toBeVisible();
});

test("las categorías siguen al alcance al bajar por la carta", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/#carta");
  const filters = page.getByRole("navigation", { name: "Categorías de la carta" });
  const dish = page.locator("#resultados-carta article").nth(4);
  await expect(dish).not.toHaveAttribute("data-revealed", "true");
  await dish.scrollIntoViewIfNeeded();
  await expect(dish).toHaveAttribute("data-revealed", "true");
  await expect(dish).toHaveCSS("animation-name", "dish-reveal");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(dish).toHaveCSS("animation-name", "none");
  await expect(filters).toBeInViewport();
  await expect(filters.getByRole("link").first()).toBeInViewport({ ratio: 1 });
  await filters.getByRole("link").last().focus();
  await expect(filters.getByRole("link").last()).toBeInViewport({ ratio: 1 });
  await filters.getByRole("link", { name: "Promociones" }).click();
  await expect(page).toHaveURL(/categoria=promociones#carta$/);
  await expect(page.locator("#resultados-carta > section > div").first()).toBeInViewport();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
});

test("la barra fija de escritorio ocupa todo el ancho y centra las categorías", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto("/#carta");
  const filters = page.getByRole("navigation", { name: "Categorías de la carta" });
  await page.locator("#resultados-carta article").nth(8).scrollIntoViewIfNeeded();

  await expect.poll(() => filters.evaluate((nav) => nav.getBoundingClientRect().top)).toBeCloseTo(0, 0);
  await expect(filters).toHaveCSS("border-top-left-radius", "0px");
  const surface = await page.locator("#resultados-carta article").first().evaluate((card) => getComputedStyle(card).backgroundColor);
  await expect(filters).toHaveClass(/\bbg-brand-surface\b/);
  await expect(filters).toHaveCSS("background-color", surface);
  const offset = await filters.evaluate((nav) => {
    const { left, right } = nav.getBoundingClientRect();
    if (left !== 0 || right !== document.documentElement.clientWidth) return Infinity;
    const links = [...nav.querySelectorAll("a")].map((link) => link.getBoundingClientRect());
    const groupLeft = Math.min(...links.map((link) => link.left));
    const groupRight = Math.max(...links.map((link) => link.right));
    return Math.abs((groupLeft + groupRight - left - right) / 2);
  });
  expect(offset).toBeLessThan(2);
});

test("detalle agotado, borrador y metadata segura", async ({ page }) => {
  await page.goto(`/productos/h3-e2e-${E2E_SOLD_OUT}`);
  await expect(page.getByText("Agotado por ahora")).toBeVisible();
  await expect(page.getByRole("button", { name: /Agregar|Pedir/ })).toHaveCount(0);
  for (const width of [360, 390, 768, 1280, 320]) {
    await page.setViewportSize({ width, height: 900 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
    expect((await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"]).analyze()).violations).toEqual([]);
    await page.screenshot({ path: `${screenshots}/detalle-agotado-${width}.png`, fullPage: true });
  }
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", "noindex, nofollow");
  const response = await page.goto(`/productos/h3-e2e-${E2E_DRAFT}`);
  expect(response?.status()).toBe(404);
  await expect(page.getByRole("heading", { name: "Este producto no está disponible" })).toBeVisible();
  await expect(page.getByText("Borrador confidencial H3")).toHaveCount(0);
  await expect(page.locator('meta[name="robots"]').last()).toHaveAttribute("content", /noindex/);
  await page.screenshot({ path: `${screenshots}/no-encontrado.png`, fullPage: true });
});

test("la búsqueda tolera tildes, conserva el contexto y se puede limpiar", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 900 });
  await page.goto("/?categoria=" + E2E_CATEGORY_SLUG + "#carta");
  const input = page.getByRole("searchbox", { name: "Buscar un plato" });
  await input.fill("sintetico porcion");
  await input.press("Enter");
  await expect(page.getByRole("status")).toContainText("1 resultado");
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.getByRole("link", { name: "Ver detalle de Plato sintético H3, Porción sintética" }).click();
  await page.getByRole("link", { name: "Volver a la carta" }).click();
  await expect(input).toHaveValue("sintetico porcion");
  await input.fill("sin coincidencias");
  await page.getByRole("button", { name: "Buscar", exact: true }).click();
  await expect(page.getByRole("status")).toContainText("0 resultados");
  await page.getByRole("link", { name: "Limpiar búsqueda" }).click();
  await expect(input).toBeEmpty();
  await expect(page.locator("#carta article")).toHaveCount(2);
});

test("imagen cargada y fallida: el texto comercial permanece legible", async ({ page }) => {
  // PNG abstracto de prueba: verifica carga y layout; no representa comida ni una foto real.
  const png = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVQIHWP4z8DwHwAFgAI/ScLbtAAAAABJRU5ErkJggg==", "base64");
  await page.route("**/_next/image?**", (route) => route.fulfill({ status: 200, contentType: "image/png", body: png }));
  await page.goto(`/productos/${E2E_SLUG}`);
  const image = page.getByAltText("Plato sintético H3, Porción sintética");
  await expect(image).toBeVisible();
  expect(await image.evaluate((element: HTMLImageElement) => element.complete && element.naturalWidth > 0)).toBe(true);
  await page.screenshot({ path: `${screenshots}/imagen-sintetica.png`, fullPage: true });
  await page.unroute("**/_next/image?**");
  await page.route("**/_next/image?**", (route) => route.fulfill({ status: 404, body: "Recurso no disponible" }));
  await page.reload();
  await expect(page.getByText("Foto no disponible")).toBeVisible();
  await expect(page.getByText("Precio por confirmar")).toBeVisible();
  await page.screenshot({ path: `${screenshots}/imagen-fallida.png`, fullPage: true });
  expect(E2E_IMAGE).toContain("items/");
});

