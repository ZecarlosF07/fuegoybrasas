import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import type { BrowserContext } from "@playwright/test";
import { createClient } from "@supabase/supabase-js";
import { randomUUID } from "node:crypto";
import sharp from "sharp";

import { E2E_ORIGIN } from "./environment";
import { evidenceDirectory } from "./evidence";
import { actorQuery, cleanupStaffFixtures, createStaffFixture, staffPool } from "../integration/staff-fixture";
import type { StaffFixture } from "../integration/types/staff-fixture";

test.describe.configure({ mode: "serial", timeout: 90000 });
test.use({ trace: "off" });
const root = E2E_ORIGIN;
const screenshots = evidenceDirectory("h4/capturas");
const category = randomUUID(), item = randomUUID();
const comboName="Combo "+randomUUID();
const extraCategory=randomUUID(),drink=randomUUID();
const paths: string[] = [];
let manager: StaffFixture;
let cookies: Awaited<ReturnType<BrowserContext["cookies"]>>;
let photo: Buffer;
test.beforeAll(async ({ browser }) => {
  manager = await createStaffFixture("manager");
  await staffPool.query("insert into public.categories(id,slug,name,active) values($1,'h4-e2e-'||$1::uuid::text,'Pruebas H4',true)", [category]);
  await staffPool.query("insert into public.catalog_items(id,category_id,slug,name,kind,portion_label,inclusions) values($1,$2,'h4-e2e-'||$1::uuid::text,'Producto de prueba H4','regular','Porción sintética',array['Inclusión sintética'])", [item, category]);
  photo = await sharp({ create: { width: 80, height: 60, channels: 3, background: "white" } }).png().toBuffer();
  const context = await browser.newContext({ baseURL: root }); const page = await context.newPage();
  await page.goto("/personal/acceso"); await page.getByLabel("Correo electrónico").fill(manager.email); await page.getByLabel("Contraseña", { exact: true }).fill(manager.password); await page.getByRole("button", { name: "Ingresar", exact: true }).click();
  await expect(page).toHaveURL(/\/personal$/); cookies = await context.cookies(); await context.close();
});
test.beforeEach(async ({ context, page }) => { await context.addCookies(cookies); await page.goto("/administracion/carta"); await expect(page.getByRole("heading", { name: "Administrar carta" })).toBeVisible(); });
test.afterAll(async () => {
  const connection = await staffPool.connect();
  try {
    await connection.query("begin");
    for (const table of ["catalog_prices", "catalog_items", "categories"]) await connection.query(`alter table public.${table} disable trigger catalog_no_delete`);
    await connection.query("delete from public.catalog_prices where item_id in ($1,$2)", [item,drink]);
    await connection.query("delete from public.catalog_items where name=$1 and kind='promotion'",[comboName]);
    await connection.query("delete from public.catalog_items where id in ($1,$2)", [item,drink]); await connection.query("delete from public.categories where id in ($1,$2)", [category,extraCategory]);
    for (const table of ["catalog_prices", "catalog_items", "categories"]) await connection.query(`alter table public.${table} enable trigger catalog_no_delete`);
    await connection.query("commit");
  } catch (error) { await connection.query("rollback"); throw error; } finally { connection.release(); }
  if (paths.length) expect((await createClient(process.env.NEXT_PUBLIC_SUPABASE_URL ?? "", process.env.SUPABASE_SECRET_KEY ?? "").storage.from("catalog-media").remove(paths)).error).toBeNull();
  if (manager) await cleanupStaffFixtures([manager]); await staffPool.end();
});

test("Foto muestra la referencia actual antes de reemplazarla",async ({page})=>{
  await page.setViewportSize({width:390,height:844});
  await page.getByLabel("Buscar producto",{exact:true}).fill("Lomo saltado");
  await page.getByRole("button",{name:"Editar Lomo saltado",exact:true}).click();
  await page.getByRole("button",{name:"Foto",exact:true}).click();
  const image=page.getByRole("img",{name:"Imagen referencial actual"});
  await image.scrollIntoViewIfNeeded();
  await expect.poll(()=>image.evaluate(el=>el instanceof HTMLImageElement && el.naturalWidth>0)).toBe(true);
  await expect(image).toHaveAttribute("src",/lomo-saltado/);
  await page.getByRole("heading",{name:"Fotografía"}).evaluate(el=>el.scrollIntoView());
  await page.screenshot({path:screenshots+"/foto-referencia.png"});
});

test("armar promoción con plato y adicional sin mezclar secciones",async ({page})=>{
  await staffPool.query("insert into public.categories(id,slug,name,active) values($1,'adicionales','Adicionales',true)",[extraCategory]);
  await staffPool.query("insert into public.catalog_items(id,category_id,slug,name,kind,portion_label) values($1,$2,'bebida-h4','Gaseosa','regular','500 ml')",[drink,extraCategory]);
  await staffPool.query("insert into public.catalog_prices(item_id,mode,price_cents,verified) values($1,'delivery',500,true),($1,'pickup',500,true)",[drink]);
  await staffPool.query("update public.catalog_items set publication_status='published',online_enabled=true,content_verified=true,availability='available' where id=$1",[drink]);
  await page.setViewportSize({width:390,height:844});
  await page.goto("/administracion/carta?ver=adicionales");
  await expect(page.getByRole("button",{name:"Editar Gaseosa"})).toBeVisible();
  await expect(page.getByRole("button",{name:/Editar Mostrito/})).toHaveCount(0);
  await page.screenshot({path:screenshots+"/extras.png",fullPage:true});
  await page.getByRole("button",{name:"Nuevo adicional"}).click();
  await expect(page.getByRole("heading",{name:"Crear adicional"})).toBeVisible();
  await expect(page.locator('select[name="category_id"]')).toHaveValue(extraCategory);
  await page.goto("/administracion/carta?ver=promociones");
  const click=(name:string)=>page.getByRole("button",{name,exact:true}).click();
  await click("Nueva promoción");
  await click("Adicionales");
  await page.getByRole("button",{name:/Añadir Gaseosa/}).click();
  await click("Continuar con los datos");
  await expect(page.getByText(/Elige al menos un plato disponible/)).toBeVisible();
  await click("Platos");
  await page.getByRole("button",{name:/Añadir /}).first().click();
  await page.getByRole("button",{name:/Sumar una unidad de Gaseosa/}).click();
  await expect(page.getByText(/Por separado: S/)).toBeVisible();
  await expect(page.getByText(/Elige al menos un plato disponible/)).toHaveCount(0);
  await page.getByRole("group",{name:"Arma tu promoción"}).evaluate(el=>el.scrollIntoView());
  await page.screenshot({path:screenshots+"/combo.png"});
  await click("Continuar con los datos");
  await expect(page.locator('textarea[name="inclusions"]')).toHaveValue(/2 × Gaseosa/);
  await page.locator('input[name="name"]').fill(comboName);
  await page.locator('input[name="portion_label"]').fill("Dúo");
  const categoryField=page.locator('select[name="category_id"]');
  if (!(await categoryField.inputValue())) await categoryField.selectOption(category);
  await click("Guardar cambios");
  await expect.poll(async()=> (await staffPool.query("select inclusions from public.catalog_items where name=$1 and kind='promotion' and publication_status='draft'",[comboName])).rows[0]?.inclusions?.[0]).toContain("2 × Gaseosa");
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
});

test("editor móvil y teclado; publicación denegada, precio confirmado y carta actualizada", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 900 });
  const search = page.getByLabel("Buscar producto", { exact: true });
  await search.fill("mostrito");
  await page.evaluate(()=>window.scrollTo(0,0));
  const photo=page.locator('main li img').first();
  await expect.poll(()=>photo.evaluate(el=>el instanceof HTMLImageElement && el.naturalWidth>0)).toBe(true);
  await page.screenshot({path:screenshots+"/productos.png",animations:"disabled"});
  await page.setViewportSize({width:1280,height:960});
  await page.screenshot({path:screenshots+"/productos-escritorio.png",animations:"disabled"});
  await page.setViewportSize({width:390,height:900});
  await search.fill("porcion sintetica");
  const product = page.getByRole("button", { name: "Editar Producto de prueba H4", exact: true });
  await expect(product).toHaveAccessibleDescription(/Porción sintética/);
  await product.click();
  await expect(search).toBeHidden();
  await page.getByRole("link", { name: "Volver a la lista de productos" }).click();
  await expect(search).toHaveValue("porcion sintetica");
  await product.click();
  await expect(page.getByRole("region", { name: "Edición de carta", exact: true })).toBeFocused();
  const editor = page.getByRole("region", { name: "Editor de carta" });
  await page.getByRole("button", {name:"Publicación", exact:true}).click();
  await editor.getByLabel("Habilitado para la web").check(); await editor.getByLabel("Confirmo la porción y las inclusiones").check(); await editor.getByLabel("Estado de publicación").selectOption("published");
  await editor.getByRole("button", { name: "Guardar cambios", exact: true }).click();
  await expect(editor.getByRole("alert")).toContainText("No se puede publicar"); await expect(editor.getByRole("alert")).toBeFocused();
  await page.screenshot({ path: `${screenshots}/publicacion-denegada.png`, fullPage: true });
  await editor.getByLabel("Estado de publicación").selectOption("draft"); await editor.getByRole("button", { name: "Guardar cambios", exact: true }).click();
  await expect(page.getByRole("status")).toContainText("Cambios guardados");
  await page.getByRole("button", {name:"Precios", exact:true}).click();
  await page.getByRole("button", { name: "Agregar precio", exact: true }).click();
  await page.getByLabel("Precio en soles").fill("15.90"); await page.getByLabel("Confirmado por el negocio").check(); await page.getByRole("button", { name: "Guardar cambios", exact: true }).click();
  await expect(page.getByRole("status")).toContainText("Cambios guardados"); await page.getByRole("button", { name: "Volver al producto" }).click();
  await page.getByRole("button", {name:"Publicación", exact:true}).click();
  await editor.getByLabel("Estado de publicación").selectOption("published"); await editor.getByRole("button", { name: "Guardar cambios", exact: true }).click();
  await expect(page.getByRole("status")).toContainText("Cambios guardados");
  const publicData = (await (await page.request.get("/api/catalog")).json()).data;
  expect(publicData.items.find((entry: { id: string }) => entry.id === item)?.prices[0].priceCents).toBe(1590);
  for (const width of [360, 390, 768, 1280, 320]) {
    await page.setViewportSize({ width, height: 900 }); expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    expect((await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"]).analyze()).violations).toEqual([]);
    await page.screenshot({ path: `${screenshots}/editor-${width}.png`, fullPage: true });
  }
  await page.getByRole("button", {name:"Datos", exact:true}).click();
  await editor.getByLabel("Nombre", { exact: true }).focus(); await page.keyboard.press("Tab"); await expect(editor.getByLabel("Identificador de la URL")).toBeFocused();
  await page.setViewportSize({ width: 640, height: 900 }); expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test("precio web, ficha móvil, vista previa y copia local", async ({ page }) => {
  await page.setViewportSize({width:390,height:844});
  await page.getByLabel("Buscar producto").fill("Producto de prueba H4");
  await page.screenshot({path:screenshots+"/lista-movil.png",fullPage:true});
  await page.getByRole("button", {name:"Precio", exact:true}).click();
  await page.getByRole("textbox",{name:/Precio web de/}).fill("16,80");
  page.once("dialog",dialog=>dialog.accept());
  await page.getByRole("button", {name:"Confirmar precios", exact:true}).click();
  await expect(page.getByRole("status")).toContainText("Cambios guardados");
  await expect(page.getByText("S/ 16.80",{exact:true}).or(page.getByText("S/16.80",{exact:true}))).toBeVisible();
  await page.getByRole("button", {name:"Duplicar", exact:true}).click();
  const name=page.getByLabel("Nombre",{exact:true});
  await name.fill("Pollo con ají");
  await expect(page.getByLabel("Identificador de la URL")).toHaveValue("pollo-con-aji");
  await page.getByRole("button", {name:"Vista previa", exact:true}).click();
  await expect(page.getByRole("heading",{name:"Pollo con ají"})).toBeVisible();
  page.once("dialog", dialog=>dialog.accept());
  await page.getByRole("link",{name:"Volver a la lista de productos"}).click();
  await page.getByRole("button", {name:"Duplicar", exact:true}).click();
  await expect(name).toHaveValue("Pollo con ají");
  await page.getByRole("button", {name:"Publicación", exact:true}).click();
  await expect(page.getByLabel("Estado de publicación")).toHaveValue("draft");
  await expect(page.getByLabel("Habilitado para la web")).not.toBeChecked();
});

test("acciones rápidas y reordenación sin publicar cambios de orden", async ({page})=>{
  await page.setViewportSize({width:360,height:800});
  const search=page.getByLabel("Buscar producto");
  await search.fill("Producto de prueba H4");
  for (const [action, confirmation] of [["Agotar","Marcar agotado"],["Habilitar","Marcar disponible"]]) {
    await page.getByRole("button",{name:action,exact:true}).click();
    await page.getByRole("button",{name:confirmation,exact:true}).click();
    await expect(page.getByRole("status")).toContainText("Cambios guardados");
  }
  await search.clear();
  await page.getByRole("combobox",{name:"Filtrar por categoría"}).selectOption({label:"Mostritos"});
  await page.getByRole("button",{name:"Ordenar productos"}).click();
  const rows=page.locator("[data-position]");
  const original=await rows.first().locator("p").innerText();
  await rows.first().getByRole("button",{name:/Bajar/}).click();
  await expect(rows.nth(1).locator("p")).toHaveText(original);
  page.once("dialog",dialog=>dialog.accept());
  await page.getByRole("button",{name:"Cancelar"}).click();
  await expect(search).toBeVisible();
});

test("conflicto conserva entrada y respuesta perdida recupera recibo sin duplicación", async ({ page }) => {
  await page.getByRole("button", { name: "Editar Producto de prueba H4", exact: true }).click();
  const old = Number((await staffPool.query("select revision from public.catalog_items where id=$1", [item])).rows[0].revision);
  await actorQuery(manager, "select public.update_catalog_item($1,$2,'{\"availability\":\"sold_out\"}',$3)", [item, old, randomUUID()]);
  await page.getByLabel("Nombre", { exact: true }).fill("Edición antigua que se conserva"); await page.getByRole("button", { name: "Guardar cambios", exact: true }).click();
  await expect(page.locator("main").getByRole("alert")).toContainText("El registro cambió"); await expect(page.getByLabel("Nombre", { exact: true })).toHaveValue("Edición antigua que se conserva");
  await page.screenshot({ path: `${screenshots}/conflicto.png`, fullPage: true });
  page.once("dialog", dialog=>dialog.accept());
  await page.getByRole("button", { name: "Descartar cambios y cargar versión actual" }).click(); await expect(page.getByLabel("Nombre", { exact: true })).toHaveValue("Producto de prueba H4");
  await page.getByRole("button", {name:"Publicación", exact:true}).click();
  await page.route("**/administracion/carta", async (route) => { await route.fetch(); await route.abort("failed"); }, { times: 1 });
  await page.getByLabel("Disponibilidad").selectOption("available"); await page.getByRole("button", { name: "Guardar cambios", exact: true }).click();
  await expect(page.locator("main").getByRole("alert")).toContainText("No pudimos comprobar");
  const raw = await page.evaluate(() => sessionStorage.getItem("fyb.catalog-operations.v1"));
  expect(raw).not.toContain("Producto de prueba H4"); const operation = JSON.parse(raw ?? "{}").operationId;
  await page.getByRole("button", { name: "Comprobar resultado", exact: true }).click(); await expect(page.getByRole("status")).toContainText("Resultado registrado");
  expect((await staffPool.query("select count(*)::int total from app_private.audit_entries where operation_id=$1", [operation])).rows[0].total).toBe(1);
  expect(await page.evaluate(() => sessionStorage.getItem("fyb.catalog-operations.v1"))).toBeNull();
});

test("handler real rechaza archivos falsos y límites; subida, asociación y limpieza controladas", async ({ page }) => {
  const endpoint = "/api/admin/catalog/images";
  const headers = { Origin: root };
  const invalid = await page.request.post(endpoint, { headers, multipart: { itemId: item, uploadId: randomUUID(), file: { name: "fake.png", mimeType: "image/png", buffer: Buffer.from("no es una imagen") } } }); expect(invalid.status()).toBe(400);
  const huge = await page.request.post(endpoint, { headers, multipart: { itemId: item, uploadId: randomUUID(), file: { name: "large.png", mimeType: "image/png", buffer: Buffer.alloc(4 * 1024 * 1024 + 1) } } }); expect(huge.status()).toBe(413);
  expect(huge.headers()["cache-control"]).toContain("no-store");
  const foreign = await page.request.post(endpoint, { headers: { Origin: "https://example.test" }, multipart: { itemId: item, uploadId: randomUUID(), file: { name: "test.png", mimeType: "image/png", buffer: photo } } }); expect(foreign.status()).toBe(403);
  await page.getByRole("button", { name: "Editar Producto de prueba H4", exact: true }).click();
  await page.getByRole("button", {name:"Foto", exact:true}).click();
  await page.getByLabel("Seleccionar fotografía").setInputFiles({ name: "abstract-test.png", mimeType: "image/png", buffer: photo }); await page.getByLabel("La fotografía corresponde al producto y su uso está autorizado").check();
  await page.getByRole("button", { name: "Subir fotografía", exact: true }).click(); await expect(page.getByRole("status")).toContainText("Foto subida");
  const ref = JSON.parse(await page.evaluate(() => sessionStorage.getItem("fyb.catalog-media.v1")) ?? "{}"); paths.push(ref.imagePath);
  expect((await staffPool.query("select image_path from public.catalog_items where id=$1", [item])).rows[0].image_path).toBeNull();
  await page.screenshot({ path: `${screenshots}/foto-subida.png`, fullPage: true });
  await page.getByRole("button", { name: "Asociar foto al producto", exact: true }).click(); await expect(page.getByRole("status")).toContainText("Foto asociada");
  expect((await staffPool.query("select image_path from public.catalog_items where id=$1", [item])).rows[0].image_path).toBe(ref.imagePath);
  const protectedCleanup = await page.request.delete(endpoint, { headers, data: { imagePath: ref.imagePath, operationId: randomUUID() } }); expect(protectedCleanup.status()).toBe(409);
  const orphanPath = `items/${item}/${randomUUID()}.png`; const uploaded = await page.request.post(endpoint, { headers, multipart: { itemId: item, uploadId: orphanPath.split("/")[2].split(".")[0], file: { name: "orphan.png", mimeType: "image/png", buffer: photo } } }); expect(uploaded.status()).toBe(200);
  const operationId = randomUUID(); const cleaned = await page.request.delete(endpoint, { headers, data: { imagePath: orphanPath, operationId } }); expect(cleaned.status()).toBe(200);
  expect((await page.request.delete(endpoint, { headers, data: { imagePath: orphanPath, operationId } })).status()).toBe(200);
  expect((await (await page.request.get(`${endpoint}?imagePath=${encodeURIComponent(orphanPath)}`)).json()).data.exists).toBe(false);
});

test("retirar y restaurar conserva UUID, imagen y precio sin reactivar publicación", async ({ page }) => {
  await page.getByRole("button", { name: "Editar Producto de prueba H4", exact: true }).click(); await page.getByRole("button", {name:"Publicación", exact:true}).click(); await page.getByLabel("Motivo de la acción").fill("Retiro sintético para revisión"); await page.getByRole("button", { name: "Confirmar retiro", exact: true }).click();
  await expect(page.getByRole("status")).toContainText("Registro retirado"); await page.screenshot({ path: `${screenshots}/retirado.png`, fullPage: true });
  const before = (await staffPool.query("select image_path from public.catalog_items where id=$1", [item])).rows[0];
  const refused = await page.request.delete("/api/admin/catalog/images", { headers: { Origin: root }, data: { imagePath: before.image_path, operationId: randomUUID() } }); expect(refused.status()).toBe(409);
  await page.getByLabel("Motivo de la acción").fill("Restauración sintética para revisión"); await page.getByRole("button", { name: "Confirmar restauración", exact: true }).click(); await expect(page.getByRole("status")).toContainText("sin reactivación automática");
  await expect(page.getByLabel("Estado de publicación")).toHaveValue("draft"); await expect(page.getByLabel("Habilitado para la web")).not.toBeChecked(); await expect(page.getByLabel("Confirmo la porción y las inclusiones")).not.toBeChecked();
  expect((await staffPool.query("select verified from public.catalog_prices where item_id=$1", [item])).rows[0].verified).toBe(false);
  expect((await (await page.request.get("/api/catalog")).json()).data.items.some((entry: { id: string }) => entry.id === item)).toBe(false);
  await page.screenshot({ path: `${screenshots}/restaurado.png`, fullPage: true });
});
