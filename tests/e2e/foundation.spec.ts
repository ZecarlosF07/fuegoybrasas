import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

import { evidenceDirectory } from "./evidence";

const EVIDENCE_DIR = evidenceDirectory("h3/capturas");
const VIEWPORT_WIDTHS = [360, 390, 768, 1280];

for (const width of VIEWPORT_WIDTHS) {
  test(`base visual a ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Ven con hambre.");
    await expect(page.getByText("Pollo a la brasa, mostritos, alitas y platos a la carta en Parcona.")).toBeVisible();
    const heroImage = page.getByRole("img", { name: /Imagen referencial de un pollo a la brasa/ });
    await expect(heroImage).toBeVisible();
    await expect.poll(() => heroImage.evaluate((element) => element.getAttribute("src")?.includes("hero-pollo-a-la-brasa") && element instanceof HTMLImageElement && element.naturalWidth > 0)).toBe(true);
    await expect(page.locator("html")).toHaveAttribute("lang", "es");
    const hasOverflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
    expect(hasOverflow).toBe(false);
    const action = page.getByRole("link", { name: "Explorar la carta", exact: true });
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
    const platter = page.locator("[data-hero-platter]");
    await expect(page.locator("[data-image-loaded]")).toHaveAttribute("data-image-loaded", "true");
    await platter.hover();
    await expect(platter.locator(":scope > div")).toHaveCSS("animation-name", "none");
    await expect(platter.locator("..")).toHaveCSS("transform", "none");
  }
  await page.screenshot({ path: `${EVIDENCE_DIR}/reflujo-320.png`, fullPage: true });
});

test("portada táctil: el plato entra tras cargar y la carta queda al alcance", async ({ browser }) => {
  const page = await browser.newPage({
    viewport: { width: 375, height: 667 },
    isMobile: true,
    hasTouch: true,
  });
  try {
    await page.goto("/");
    const platter = page.locator("[data-hero-platter]");
    await expect(platter.locator(":scope > div")).toHaveCSS("animation-name", "hero-arrival");
    const action = page.getByRole("link", { name: "Explorar la carta", exact: true });
    await expect(action).toBeInViewport({ ratio: 1 });
    expect((await action.boundingBox())?.width).toBe(343);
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

test("la escena inclina el plato y vuelve a su posición al sacar el puntero", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto("/");
  const platter = page.locator("[data-hero-platter]");
  const plane = platter.locator("..");
  await expect(platter.locator(":scope > div")).toHaveCSS("animation-name", "hero-arrival");
  await platter.hover();
  await expect(plane).not.toHaveCSS("transform", "none");
  await page.mouse.move(0, 0);
  await expect(plane).toHaveCSS("transform", "none");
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
