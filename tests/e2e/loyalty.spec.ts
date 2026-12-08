import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import type { BrowserContext, Page } from "@playwright/test";
import { randomUUID } from "node:crypto";

import { signInStaffBrowser } from "./staff-browser";
import { E2E_ORIGIN } from "./environment";
import { evidenceDirectory } from "./evidence";
import { cleanupLoyaltyFixtures, testLaunchChecks, testProgramId } from "../integration/loyalty-fixture";
import { actorQuery, cleanupStaffFixtures, createStaffFixture, staffPool } from "../integration/staff-fixture";
import type { StaffFixture } from "../integration/types/staff-fixture";
import { serializeDraft } from "@/features/cart/services/storage";
import { cartDraft } from "@/features/cart/tests/fixtures";

test.describe.configure({ mode: "serial", timeout: 90000 });
test.use({ trace: "off" });
const captures = evidenceDirectory("h6/acceso-sin-sms/capturas");
let manager: StaffFixture, staffCookies: Awaited<ReturnType<BrowserContext["cookies"]>>, customerCookies: Awaited<ReturnType<BrowserContext["cookies"]>>;
let settings: Record<string, unknown>, program: Record<string, unknown>, customerId = "", cardId = "";
const paymentId = randomUUID(), paymentCode = "h6-" + paymentId;
const extraCustomerIds: string[] = [];
test.beforeAll(async ({ browser }) => {
  settings = (await staffPool.query("select * from public.business_settings where id=1")).rows[0];
  program = (await staffPool.query("select * from app_private.loyalty_program_versions where id=$1", [testProgramId])).rows[0];
  manager = await createStaffFixture("manager");
  await actorQuery(manager, "select public.activate_loyalty_program($1,$2,650,$3,$4,$5)", [testProgramId, program.revision, "fyb-loyalty-v1", JSON.stringify(testLaunchChecks), randomUUID()]);
  const revision = (await staffPool.query("select revision from app_private.loyalty_program_versions where id=$1", [testProgramId])).rows[0].revision;
  await actorQuery(manager, "select public.set_reward_availability($1,$2,true,$3)", [testProgramId, revision, randomUUID()]);
  await staffPool.query("insert into public.payment_methods(id,code,label,enabled,verified) values($1,$2,'Pago sintético H6',true,true)", [paymentId, paymentCode]);
  await staffPool.query("update public.business_settings set ordering_enabled=true,schedule_confirmed=false where id=1");
  const context = await browser.newContext({ baseURL: E2E_ORIGIN });
  const page = await context.newPage(); await signInStaffBrowser(page, manager);
  staffCookies = await context.cookies(); await context.close();
});
test.afterAll(async () => {
  const ids = (await staffPool.query("select id from auth.users where phone in ('51999000001','51999000002')")).rows.map((row) => row.id);
  if (settings && program) await cleanupLoyaltyFixtures(ids, settings, program, [...extraCustomerIds, ...(customerId ? [customerId] : [])]);
  await staffPool.query("begin");
  await staffPool.query("alter table public.payment_methods disable trigger catalog_no_delete");
  await staffPool.query("delete from public.payment_methods where id=$1", [paymentId]);
  await staffPool.query("alter table public.payment_methods enable trigger catalog_no_delete");
  if (settings) await staffPool.query("update public.business_settings set ordering_enabled=$1,revision=$2,updated_at=$3,schedule_confirmed=$4 where id=1", [settings.ordering_enabled, settings.revision, settings.updated_at, settings.schedule_confirmed]);
  await staffPool.query("commit");
  if (manager) await cleanupStaffFixtures([manager]);
  await staffPool.end();
});
async function checkLayout(page: Page, name: string) {
  // La redirección SSR puede completar antes de que Next instale sus metadatos.
  await expect(page).toHaveTitle(/Fuego y Brasas$/);
  for (const width of [360, 390, 768, 1280, 320]) {
    await page.setViewportSize({ width, height: 900 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    expect((await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"]).analyze()).violations).toEqual([]);
    await page.screenshot({ path: captures + "/" + name + "-" + width + ".png", fullPage: true });
  }
}
test("administrador conserva el costo del premio desconocido sin bloquear la tarjeta", async ({ page, context }) => {
  await context.addCookies(staffCookies);
  await page.goto("/administracion/configuracion");
  const cost = page.getByLabel("Costo de referencia del premio (soles, opcional)");
  await cost.fill("");
  await page.getByRole("button", { name: "Guardar costo de referencia", exact: true }).click();
  await expect.poll(async () => (await staffPool.query("select reward_cost_cents from app_private.loyalty_program_versions where id=$1", [testProgramId])).rows[0].reward_cost_cents).toBeNull();
  await expect(cost).toHaveValue("");
  await expect(page.getByLabel("Costo real confirmado por el responsable")).toHaveCount(0);
  await page.setViewportSize({ width: 390, height: 900 });
  await page.screenshot({ path: captures + "/programa-costo-opcional.png", fullPage: true });
});

test("alta sin SMS, cero sellos, acceso privado y preferencias explícitas", async ({ page, context }) => {
  await page.goto("/mi-tarjeta"); await expect(page).toHaveURL(/\/mi-tarjeta\/acceso$/);
  await expect(page.getByRole("button", { name: "Cerrar sesión" })).toHaveCount(0);
  await page.getByText("¿Ya tienes una tarjeta?", { exact: true }).click();
  await expect(page.getByText(/Abre el enlace privado que guardaste/)).toBeVisible();
  await checkLayout(page, "alta-sin-sms");
  await expect(page.getByLabel("Código recibido por SMS")).toHaveCount(0);
  await page.getByLabel("Tu celular peruano").fill("999000001");
  await page.getByLabel("Tu nombre", { exact: true }).fill("Cliente sintético H6");
  await page.getByLabel("Leí y acepto las condiciones vigentes de la tarjeta").check();
  await page.getByRole("button", { name: "Crear mi tarjeta" }).click();
  await expect(page).toHaveURL(/\/mi-tarjeta$/); await expect(page.getByText("0 de 10 sellos", { exact: true })).toBeVisible();
  const before = await page.request.get("/api/me/card");
  expect(before.headers()["cache-control"]).toBe("private, no-store");
  const own = (await before.json()).data; customerId = own.customerId; cardId = own.cardId;
  expect((await staffPool.query("select auth_user_id from app_private.customers where id=$1", [customerId])).rows[0].auth_user_id).toBeNull();
  expect(own.phone).toBeUndefined(); expect(own.netStamps).toBe(0);
  expect((await (await page.request.get("/api/me/card?customerId=" + randomUUID())).json()).data.cardId).toBe(cardId);
  await page.getByLabel("Indicaciones frecuentes (opcional)").fill("Sin ají sintético");
  await page.getByRole("button", { name: "Guardar indicaciones", exact: true }).click();
  await expect(page.getByText("Indicaciones guardadas. Solo se usarán en tu pedido cuando tú las apliques.")).toBeVisible();
  await checkLayout(page, "tarjeta-vacia");
  customerCookies = await context.cookies();
  await page.goto("/personal"); await expect(page).toHaveURL(/\/personal\/acceso$/);
  await expect(page.getByRole("heading", { name: "Buscar tarjeta del cliente" })).toHaveCount(0);
});
test("personal autorizado: décimo sello, canje sin compra e incidencia sin restitución", async ({ page, context }) => {
  await context.addCookies(staffCookies);
  for (let visit = 0; visit < 9; visit++) await actorQuery(manager, "select public.credit_stamp($1,$2,true,true)", [customerId, randomUUID()]);
  await page.goto("/personal"); await page.getByLabel("Celular peruano del cliente").fill("999000001");
  await page.getByRole("button", { name: "Buscar tarjeta", exact: true }).click();
  await expect(page).toHaveURL(new RegExp("/personal/clientes/" + customerId + "$"));
  await expect(page.getByText("9 de 10 sellos", { exact: true })).toBeVisible();
  await page.getByRole("link", { name: "Ir a registrar un sello" }).click();
  await expect(page.getByRole("heading", { name: "Acreditar una visita" })).toBeFocused();
  await page.screenshot({ path: captures + "/nueve-sellos.png", fullPage: true });
  await page.getByRole("button", { name: "Registrar un sello", exact: true }).click();
  await expect(page.getByText("Confirma que el pedido ya fue entregado.", { exact: false })).toBeVisible();
  await page.screenshot({ path: captures + "/confirmaciones-faltantes.png", fullPage: true });
  await page.getByLabel("La compra presencial está pagada").check();
  await page.getByLabel("El pedido ya fue entregado al cliente").check();
  await page.getByLabel("Referencia de visita o comprobante (opcional)").fill("H6-VISITA-10");
  await page.getByRole("button", { name: "Registrar un sello", exact: true }).click();
  await expect(page.getByText("0 de 10 sellos", { exact: true })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Premios disponibles · 1" })).toBeVisible();
  await expect(page.getByLabel("La compra presencial está pagada")).not.toBeChecked();
  await checkLayout(page, "premio-personal");
  await page.getByRole("link", { name: "Ir a canjear un premio" }).click();
  await expect(page.getByRole("heading", { name: "Canjear un premio" })).toBeFocused();
  const rewardId = (await staffPool.query("select id from app_private.loyalty_rewards where card_id=$1", [cardId])).rows[0].id;
  await page.getByLabel("Premio disponible", { exact: true }).selectOption(rewardId);
  await page.getByLabel("Es otra visita posterior a la que generó el premio").check();
  await page.getByLabel("Cocina confirmó que el premio puede entregarse").check();
  let lostRedemptionResponse = false;
  await page.route("**/personal/clientes/**", async (route) => {
    if (lostRedemptionResponse || route.request().method() !== "POST") { await route.continue(); return; }
    lostRedemptionResponse = true;
    await route.fetch(); await route.fulfill({ status: 503, body: "Respuesta de canje sintética perdida" });
  });
  await page.getByRole("button", { name: "Registrar canje", exact: true }).click();
  await expect(page.getByRole("button", { name: "Comprobar resultado", exact: true })).toBeVisible();
  expect(lostRedemptionResponse).toBe(true); await page.reload();
  await page.screenshot({ path: captures + "/canje-pendiente.png", fullPage: true });
  await expect(page.getByRole("button", { name: "Reintentar este canje" })).toBeDisabled();
  await page.getByRole("button", { name: "Comprobar resultado", exact: true }).click();
  await expect(page.getByText("Resultado registrado. Se consultó la ficha actual; no se repitió la operación.")).toBeVisible();
  await expect(page.getByRole("heading", { name: "Premios disponibles · 0" })).toBeVisible();
  expect((await staffPool.query("select count(*)::int count from app_private.loyalty_events where reward_id=$1 and event_type='reward_redeemed'", [rewardId])).rows[0].count).toBe(1);
  expect((await staffPool.query("select net_stamps from app_private.loyalty_cards where id=$1", [cardId])).rows[0].net_stamps).toBe(10);
  await page.getByLabel("Tipo de incidencia").selectOption("reward_delivery_failed");
  await page.getByLabel("Premio canjeado relacionado").selectOption(rewardId);
  await page.getByLabel("Descripción de la incidencia").fill("No se pudo entregar el premio registrado de prueba.");
  await page.getByRole("button", { name: "Registrar incidencia", exact: true }).click();
  await expect(page.getByText("Incidencias abiertas: 1. Su registro no corrige el saldo automáticamente.")).toBeVisible();
  expect((await staffPool.query("select status from app_private.loyalty_rewards where id=$1", [rewardId])).rows[0].status).toBe("redeemed");
});
test("resultado perdido y recarga consultan recibo antes de otro sello", async ({ page, context }) => {
  await context.addCookies(staffCookies); await page.goto("/personal/clientes/" + customerId);
  await page.getByLabel("La compra presencial está pagada").check(); await page.getByLabel("El pedido ya fue entregado al cliente").check();
  await page.getByLabel("Referencia de visita o comprobante (opcional)").fill("H6-UNCERTAIN");
  let intercepted = false;
  await page.route("**/personal/clientes/**", async (route) => {
    if (intercepted || route.request().method() !== "POST" || !(route.request().postData() ?? "").includes("H6-UNCERTAIN")) { await route.continue(); return; }
    intercepted = true; await route.fetch(); await route.fulfill({ status: 503, body: "Resultado de transporte sintético perdido" });
  });
  await page.getByRole("button", { name: "Registrar un sello", exact: true }).click();
  await expect(page.getByRole("button", { name: "Comprobar resultado", exact: true })).toBeVisible();
  expect(intercepted).toBe(true); await page.reload();
  await expect(page.getByText("1 de 10 sellos", { exact: true })).toBeVisible();
  await page.screenshot({ path: captures + "/operacion-pendiente-once-sellos.png", fullPage: true });
  await expect(page.getByRole("button", { name: "Reintentar esta acreditación" })).toBeDisabled();
  const journal = await page.evaluate(() => sessionStorage.getItem("fyb.staff-operations.v1"));
  expect(journal).not.toContain("H6-UNCERTAIN"); expect(journal).not.toContain("999000001");
  await page.getByRole("button", { name: "Comprobar resultado", exact: true }).click();
  await expect(page.getByText("Resultado registrado. Se consultó la ficha actual; no se repitió la operación.")).toBeVisible();
  expect((await staffPool.query("select net_stamps from app_private.loyalty_cards where id=$1", [cardId])).rows[0].net_stamps).toBe(11);
  expect(await page.evaluate(() => sessionStorage.getItem("fyb.staff-operations.v1"))).toBeNull();
});
test("si el diario no puede guardarse, el botón no envía una acreditación", async ({ page, context }) => {
  await context.addCookies(staffCookies);
  await page.goto("/personal/clientes/" + customerId);
  await page.getByLabel("La compra presencial está pagada").check();
  await page.getByLabel("El pedido ya fue entregado al cliente").check();
  await page.getByLabel("Referencia de visita o comprobante (opcional)").fill("H6-STORAGE-FAILURE");
  await page.evaluate(() => {
    const original = Storage.prototype.setItem;
    Storage.prototype.setItem = function (key, value) {
      if (key === "fyb.staff-operations.v1") throw new DOMException("Storage sintético no disponible", "QuotaExceededError");
      original.call(this, key, value);
    };
  });
  let writes = 0;
  page.on("request", (request) => { if (request.method() === "POST") writes += 1; });
  await page.getByRole("button", { name: "Registrar un sello", exact: true }).click();
  await expect(page.locator("main").getByRole("alert")).toContainText("No pudimos comprobar el resultado o guardar su referencia.");
  expect(writes).toBe(0);
  expect((await staffPool.query("select net_stamps from app_private.loyalty_cards where id=$1", [cardId])).rows[0].net_stamps).toBe(11);
  await page.screenshot({ path: captures + "/diario-no-disponible.png", fullPage: true });
});

test("la nota del pedido es manual y no consulta las preferencias de la tarjeta", async ({ page, context }) => {
  await context.addCookies(customerCookies);
  let cardRequests = 0;
  await page.route("**/api/me/card", (route) => {
    cardRequests += 1;
    return route.fulfill({ status: 503, body: "{}" });
  });
  await page.goto("/productos/gran-promocion"); await page.getByRole("button", { name: "Agregar al pedido", exact: true }).click();
  await page.getByRole("link", { name: "Revisar pedido", exact: true }).click();
  const note = page.getByLabel("Nota para tu pedido (opcional)");
  await expect(note).toBeVisible();
  await expect(note).toBeEmpty();
  await expect(page.getByRole("button", { name: "Aplicar mis indicaciones frecuentes" })).toHaveCount(0);
  await note.fill("Nota manual de prueba");
  await page.reload();
  await expect(note).toHaveValue("Nota manual de prueba");
  await page.route("https://wa.me/**", route => route.fulfill({ status: 200, body: "Chat sintético" }));
  await page.getByRole("button", { name: "Pedir ya", exact: true }).click();
  await expect(page).toHaveURL(/^https:\/\/wa\.me\//);
  const message = new URL(page.url()).searchParams.get("text");
  expect(message).toContain("Nota manual de prueba");
  expect(message).not.toContain("Sin ají sintético");
  expect(cardRequests).toBe(0);
});
test("cambiar contacto sin SMS conserva tarjeta; enlace privado abre en otro dispositivo", async ({ page, context, browser }) => {
  await context.addCookies(customerCookies); await page.goto("/mi-tarjeta/telefono");
  await page.getByLabel("Nuevo celular peruano").fill("999000002");
  await page.getByRole("button", { name: "Guardar teléfono de contacto", exact: true }).click();
  await expect(page).toHaveURL(/\/mi-tarjeta$/);
  const own = (await (await page.request.get("/api/me/card")).json()).data;
  expect(own.cardId).toBe(cardId); expect(own.netStamps).toBe(11);

  expect((await actorQuery(manager, "select public.lookup_customer('+51999000001') data")).rows[0].data.found).toBe(false);
  expect((await actorQuery(manager, "select public.lookup_customer('+51999000002') data")).rows[0].data.card.cardId).toBe(cardId);
  await page.getByRole("button", { name: "Copiar enlace y mostrar QR" }).click();
  await expect(page.getByLabel("Enlace privado de mi tarjeta")).toBeVisible();
  const link = await page.getByLabel("Enlace privado de mi tarjeta").inputValue();
  const other = await browser.newContext({ baseURL: E2E_ORIGIN }); const otherPage = await other.newPage();
  await otherPage.goto("/mi-tarjeta/acceso");
  await otherPage.getByLabel("Tu nombre", { exact: true }).fill("Otra tarjeta sintética H6");
  await otherPage.getByLabel("Tu celular peruano").fill("999000003");
  await otherPage.getByLabel("Leí y acepto las condiciones vigentes de la tarjeta").check();
  await otherPage.getByRole("button", { name: "Crear mi tarjeta", exact: true }).click();
  await expect(otherPage).toHaveURL(/\/mi-tarjeta$/);
  const previousCard = (await (await otherPage.request.get("/api/me/card")).json()).data;
  extraCustomerIds.push(previousCard.customerId);
  await otherPage.goto("/mi-tarjeta/acceso#tarjeta=" + "f".repeat(64));
  await otherPage.getByRole("button", { name: "Abrir mi tarjeta", exact: true }).click();
  await expect(otherPage.locator("main").getByRole("alert")).toBeVisible();
  expect((await (await otherPage.request.get("/api/me/card")).json()).data.cardId).toBe(previousCard.cardId);
  await otherPage.goto(link.replace("http://localhost:3000", E2E_ORIGIN));
  await expect(otherPage.getByRole("button", { name: "Abrir mi tarjeta", exact: true })).toBeVisible();
  await expect.poll(() => new URL(otherPage.url()).hash.length).toBe(0);
  expect((await (await otherPage.request.get("/api/me/card")).json()).data.cardId).toBe(previousCard.cardId);
  await otherPage.getByRole("button", { name: "Abrir mi tarjeta", exact: true }).click();
  await expect(otherPage.getByRole("heading", { name: "Mi tarjeta", exact: true })).toBeVisible();
  expect((await (await otherPage.request.get(`${E2E_ORIGIN}/api/me/card`)).json()).data.cardId).toBe(cardId);
  await other.close(); await page.reload();
  await page.getByLabel("Tu nombre", { exact: true }).focus(); await page.keyboard.press("Tab");
  await expect(page.getByLabel("Indicaciones frecuentes (opcional)")).toBeFocused();
  expect(await page.getByLabel("Indicaciones frecuentes (opcional)").evaluate((el) => getComputedStyle(el).outlineWidth)).toBe("2px");
  await page.screenshot({ path: captures + "/foco-teclado.png", fullPage: true });
  await context.addCookies(staffCookies);
  const stored = serializeDraft({ ...cartDraft, updatedAt: new Date().toISOString() }, randomUUID());
  await page.evaluate((draft) => {
    localStorage.setItem("fyb.cart.v1", draft.commercial);
    sessionStorage.setItem("fyb.checkout.v1", draft.personal);
  }, stored);
  await page.getByRole("button", { name: "Cerrar sesión", exact: true }).click(); await expect(page).toHaveURL(/\/$/);
  expect((await page.request.get("/api/me/card")).status()).toBe(401);
  expect(await page.evaluate(() => sessionStorage.getItem("fyb.checkout.v1"))).toBeNull();
  expect(await page.evaluate(() => localStorage.getItem("fyb.cart.v1"))).toBe(stored.commercial);
  await page.goto("/personal");
  await expect(page.getByRole("heading", { name: "Buscar tarjeta del cliente", exact: true })).toBeVisible();
  await page.goto("/mi-tarjeta"); await expect(page).toHaveURL(/\/mi-tarjeta\/acceso$/);
});
test("configuración privada pausa y reanuda conservando derechos; revisión accesible", async ({ page, context }) => {
  await context.addCookies(staffCookies); await page.goto("/administracion/configuracion");
  await checkLayout(page, "programa");
  await page.getByRole("checkbox", { name: /^Habilitar tarjeta de fidelización/ }).uncheck();
  await page.getByRole("button", { name: "Guardar configuración", exact: true }).click();
  await expect(page.getByText("Configuración guardada.")).toBeVisible();
  await page.reload(); await expect(page.getByText("Programa pausado. Se conservan las tarjetas y sus premios.")).toBeVisible();
  await page.getByRole("checkbox", { name: /^Habilitar tarjeta de fidelización/ }).check();
  await page.getByRole("button", { name: "Guardar configuración", exact: true }).click();
  await expect(page.getByText("Configuración guardada.")).toBeVisible();
  await page.reload(); await expect(page.getByRole("checkbox", { name: /^Habilitar tarjeta de fidelización/ })).toBeChecked();
  expect((await staffPool.query("select net_stamps from app_private.loyalty_cards where id=$1", [cardId])).rows[0].net_stamps).toBe(11);
});
test("agotamiento, pausa y suspensión muestran derechos conservados y controles bloqueados", async ({ page, context }) => {
  await context.addCookies(staffCookies);
  for (let visit = 11; visit < 20; visit++) await actorQuery(manager, "select public.credit_stamp($1,$2,true,true)", [customerId, randomUUID()]);
  const revision = (await staffPool.query("select revision from app_private.loyalty_program_versions where id=$1", [testProgramId])).rows[0].revision;
  await actorQuery(manager, "select public.set_reward_availability($1,$2,false,$3)", [testProgramId, revision, randomUUID()]);
  await page.goto("/personal/clientes/" + customerId);
  await expect(page.getByRole("button", { name: "Registrar canje", exact: true })).toBeDisabled();
  await expect(page.getByRole("heading", { name: "Premios disponibles · 1" })).toBeVisible();
  await checkLayout(page, "premio-agotado");
  await staffPool.query("update public.business_settings set loyalty_enabled=false where id=1"); await page.reload();
  await expect(page.getByText("El programa está pausado. Conservas tu progreso y premios; por ahora no se registran sellos ni canjes.")).toBeVisible();
  await expect(page.getByRole("button", { name: "Registrar un sello", exact: true })).toBeDisabled();
  await checkLayout(page, "tarjeta-pausada");
  await staffPool.query("update app_private.loyalty_cards set status='suspended' where id=$1", [cardId]); await page.reload();
  await expect(page.getByText("Tu tarjeta está suspendida. Consulta al responsable para revisar su estado.")).toBeVisible();
  await page.screenshot({ path: captures + "/tarjeta-suspendida.png", fullPage: true });
  expect((await staffPool.query("select net_stamps from app_private.loyalty_cards where id=$1", [cardId])).rows[0].net_stamps).toBe(20);
});
