import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

import { evidenceDirectory } from "./evidence";

const EVIDENCE_DIR = evidenceDirectory("h3/capturas");
const VIEWPORT_WIDTHS = [360, 390, 768, 1280];

for (const width of VIEWPORT_WIDTHS) {
  test(`base visual a ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Hoy toca pollito.");
    await expect(page.getByText("Pollo a la brasa, mostritos, alitas y platos criollos en Parcona.")).toBeVisible();
    const heroImage = page.getByRole("img", { name: /Imagen referencial de pollo a la brasa con papas fritas/ });
    await expect(heroImage).toBeVisible();
    const asset = "hero-pollo-a-la-brasa";
    await expect.poll(() => heroImage.evaluate((element, expectedAsset) => element instanceof HTMLImageElement && element.currentSrc.includes(expectedAsset) && element.naturalWidth > 0, asset)).toBe(true);
    await expect(page.locator("html")).toHaveAttribute("lang", "es");
    const hasOverflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
    expect(hasOverflow).toBe(false);
    const action = page.getByRole("link", { name: "Ver la carta", exact: true });
    const box = await action.boundingBox();
    expect(box?.height).toBeGreaterThanOrEqual(48);
    await page.screenshot({ path: `${EVIDENCE_DIR}/inicio-${width}.png`, fullPage: true, animations: "disabled" });
    const accessibility = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"]).analyze();
    expect(accessibility.violations).toEqual([]);
  });
}

test("teclado: salto al contenido y foco completamente visible", async ({ page }) => {
  await page.goto("/");
  await page.keyboard.press("Tab");
  const skip = page.getByRole("link", { name: "Saltar al contenido" });
  await expect(skip).toBeFocused();
  await expect(skip).toBeVisible();
  await page.keyboard.press("Enter");
  await expect(page.locator("main")).toBeFocused();
  await page.keyboard.press("Tab");
  const link = page.locator("main").getByRole("link").first();
  await expect(link).toBeFocused();
  const outline = await link.evaluate((element) => getComputedStyle(element).outlineWidth);
  expect(outline).toBe("2px");
  const box = await link.boundingBox();
  expect(box?.y).toBeGreaterThanOrEqual(0);
  expect((box?.y ?? 0) + (box?.height ?? 0)).toBeLessThanOrEqual(page.viewportSize()?.height ?? 0);
  await page.screenshot({ path: `${EVIDENCE_DIR}/foco-teclado.png`, fullPage: true });
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/#carta$/);
  await expect(page.locator("#carta")).toBeFocused();
});

test("reflujo equivalente a zoom 200% y 400%; movimiento reducido", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  for (const width of [640, 320]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/");
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
    await expect(page.getByRole("link", { name: "Ver carta", exact: true })).toBeVisible();
    await expect(page.locator("[data-image-loaded]")).toHaveAttribute("data-image-loaded", "true");
    await expect(page.locator("[data-hero-photo]")).toHaveCSS("animation-name", "none");
    await expect(page.locator("[data-hero-scroll]")).toHaveCSS("animation-name", "none");
    for (const line of await page.locator("[data-hero-title-line]").all()) await expect(line).toHaveCSS("animation-name", "none");
  }
  await page.screenshot({ path: `${EVIDENCE_DIR}/reflujo-320.png`, fullPage: true });
});

test("portada táctil: la foto entra tras cargar y la carta queda al alcance", async ({ browser }) => {
  const page = await browser.newPage({
    viewport: { width: 375, height: 667 },
    isMobile: true,
    hasTouch: true,
  });
  try {
    await page.goto("/");
    await expect(page.locator("[data-hero-photo]")).toHaveCSS("animation-name", "hero-arrival");
    const titleLines = page.locator("[data-hero-title-line]");
    await expect(titleLines.first()).toHaveCSS("animation-name", "title-reveal");
    await expect(titleLines.last()).toHaveCSS("animation-delay", "0.12s");
    const action = page.getByRole("link", { name: "Ver la carta", exact: true });
    await expect(action).toBeInViewport({ ratio: 1 });
    expect((await action.boundingBox())?.width).toBeGreaterThanOrEqual(48);
    await action.tap();
    await expect(page.getByRole("heading", { name: "Nuestra carta" })).toBeInViewport();

    await page.setViewportSize({ width: 667, height: 375 });
    await page.goto("/");
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(667);
    await action.tap();
    await expect(page).toHaveURL(/#carta$/);
  } finally {
    await page.close();
  }
});

test("el banner llega a ambos bordes en pantallas anchas y anima una vez", async ({ page }) => {
  await page.setViewportSize({ width: 1920, height: 1080 });
  await page.goto("/");
  const photo = page.locator("[data-hero-photo]");
  await expect(photo).toHaveCSS("animation-name", "hero-arrival");
  await expect(photo).toHaveCSS("animation-iteration-count", "1");
  await expect(photo).toHaveCSS("transform", "matrix(1, 0, 0, 1, 0, 0)");
  const frame = await page.locator('section[aria-labelledby="bienvenida-titulo"]').boundingBox();
  expect(frame?.height).toBeGreaterThan(600);
  await expect(page.locator('section[aria-labelledby="bienvenida-titulo"] + #carta')).toHaveCount(1);
  const viewportWidth = await page.evaluate(() => document.documentElement.clientWidth);
  expect(frame?.x).toBe(0);
  expect(frame?.width).toBe(viewportWidth);
  await page.screenshot({ path: `${EVIDENCE_DIR}/inicio-1920.png` });
  const scene = page.locator("[data-hero-scroll]");
  const initial = await scene.evaluate((element) => getComputedStyle(element).transform);
  await page.evaluate(() => window.scrollTo(0, 400));
  await expect.poll(() => scene.evaluate((element) => getComputedStyle(element).transform)).not.toBe(initial);
});

test("la respuesta pública no contiene la clave secreta", async ({ page }) => {
  const response = await page.goto("/");
  expect(response?.status()).toBe(200);
  const html = await response?.text();
  expect(html).not.toContain("SUPABASE_SECRET_KEY");
  expect(html).not.toContain("sb_secret_");
});

test("marca y salto de teclado presentes en tarjeta y páginas informativas", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 900 });
  for (const path of ["/mi-tarjeta/acceso", "/privacidad", "/condiciones-tarjeta"]) {
    await page.goto(path);
    await expect(page.locator("header img")).toBeVisible();
    await expect(page.getByRole("link", { name: "Mi pedido", exact: true })).toBeVisible();
    await page.keyboard.press("Tab");
    await expect(page.getByRole("link", { name: "Saltar al contenido" })).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(page.locator("main#contenido")).toBeFocused();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    expect((await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"]).analyze()).violations).toEqual([]);
  }
});
