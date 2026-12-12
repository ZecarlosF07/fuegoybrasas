import { beforeEach, expect, it, vi } from "vitest";

import { changeCardContactAction, configureCardPinAction, forgetCardAction, loginCardWithPinAction, openCardLinkAction, registerCardAction } from "./card-access-actions";

const mocks = vi.hoisted(() => ({ rpc: vi.fn(), read: vi.fn(), save: vi.fn(), clear: vi.fn(), settings: vi.fn() }));
vi.mock("./card-session", () => ({ readCardKey: mocks.read, saveCardKey: mocks.save, clearCardKey: mocks.clear,
  createCardKey: () => "a".repeat(64), hashCardKey: () => "b".repeat(64) }));
vi.mock("./access-settings", () => ({ getCardAccessSettings: mocks.settings }));
vi.mock("@/lib/supabase/admin", () => ({ createPrivilegedSupabaseClient: () => ({ rpc: mocks.rpc }) }));
vi.mock("./pin-proof", () => ({ cardPinProof: () => "d".repeat(64) }));
const input = { displayName: "Ana", phone: "999000001", termsVersion: "fyb-loyalty-v1", termsAccepted: true, pin: "081527", confirmPin: "081527" };
const card = {
  customerId: "60000000-0000-4000-8000-000000000001", cardId: "60000000-0000-4000-8000-000000000002",
  displayName: "Ana", phoneMasked: "******001", frequentInstructions: "", profileRevision: 1, cardRevision: 1,
  cardStatus: "active", programEnabled: true, progress: 0, netStamps: 0, target: 10, programLabel: "Diez visitas",
  rewardProductAvailable: true, termsVersion: "fyb-loyalty-v1", availableRewards: [], recentEvents: [],
};
beforeEach(() => {
  vi.resetAllMocks(); mocks.settings.mockReturnValue({ ready: true }); mocks.read.mockResolvedValue(null);
  mocks.rpc.mockResolvedValue({ data: card, error: null });
});
it("rechaza una identidad inyectada antes de crear o guardar acceso", async () => {
  const result = await registerCardAction({ ...input, customerId: card.customerId });
  expect(result).toMatchObject({ ok: false, error: { code: "VALIDATION_ERROR" } });
  expect(mocks.rpc).not.toHaveBeenCalled(); expect(mocks.save).not.toHaveBeenCalled();
});
it("una configuración pendiente impide el alta, conservando el pedido invitado", async () => {
  mocks.settings.mockReturnValue({ ready: false });
  expect(await registerCardAction(input)).toMatchObject({ ok: false, error: { code: "CONFIG_NOT_READY" } });
  expect(mocks.rpc).not.toHaveBeenCalled(); expect(mocks.save).not.toHaveBeenCalled();
});
it("guarda acceso antes del alta para reintentar sin otra identidad tras respuesta perdida", async () => {
  mocks.rpc.mockRejectedValueOnce(new Error("respuesta perdida"));
  expect(await registerCardAction(input)).toMatchObject({ ok: false, error: { code: "OPERATION_UNCERTAIN" } });
  expect(mocks.save.mock.invocationCallOrder[0]).toBeLessThan(mocks.rpc.mock.invocationCallOrder[0]);
  mocks.read.mockResolvedValue("a".repeat(64)); expect(await registerCardAction(input)).toMatchObject({ ok: true, data: { netStamps: 0 } });
  expect(mocks.rpc).toHaveBeenLastCalledWith("register_card_with_pin", {
    p_key_hash: "b".repeat(64), p_display_name: "Ana", p_phone: "+51999000001", p_terms_version: input.termsVersion, p_terms_accepted: true,
    p_pin_proof: "d".repeat(64),
  });
});
it("un teléfono ocupado no devuelve información de la tarjeta existente", async () => {
  mocks.rpc.mockResolvedValue({ error: { message: "CUSTOMER_RECOVERY_REVIEW" }, data: null });
  const result = await registerCardAction(input);
  expect(result).toMatchObject({ ok: false, error: { code: "CUSTOMER_RECOVERY_REVIEW" } });
  expect(result).not.toHaveProperty("data"); expect(JSON.stringify(result)).not.toContain(card.customerId);
});
it("un teléfono no abre tarjetas y una clave desconocida no sustituye la cookie", async () => {
  expect(await openCardLinkAction(input.phone)).toMatchObject({ ok: false, error: { code: "AUTH_REQUIRED" } });
  expect(mocks.rpc).not.toHaveBeenCalled();
  mocks.rpc.mockResolvedValue({ data: null, error: { message: "AUTH_REQUIRED" } });
  expect(await openCardLinkAction("c".repeat(64))).toMatchObject({ ok: false }); expect(mocks.save).not.toHaveBeenCalled();
});
it("valida el enlace antes de instalar su acceso y no envía la clave cruda a PostgreSQL", async () => {
  mocks.rpc.mockResolvedValue({ data: true, error: null });
  expect(await openCardLinkAction("c".repeat(64))).toMatchObject({ ok: true, data: { destination: "/mi-tarjeta" } });
  expect(mocks.rpc).toHaveBeenCalledWith("open_legacy_card", { p_key_hash: "b".repeat(64) });
  expect(mocks.rpc.mock.invocationCallOrder[0]).toBeLessThan(mocks.save.mock.invocationCallOrder[0]);
  expect(mocks.save).toHaveBeenCalledWith("c".repeat(64));
});
it("exige una sesión anterior válida para configurar PIN y guarda la sesión nueva", async () => {
  const pin = { pin: input.pin, confirmPin: input.confirmPin };
  expect(await configureCardPinAction(pin)).toMatchObject({ ok: false, error: { code: "AUTH_REQUIRED" } });
  mocks.read.mockResolvedValue("a".repeat(64));
  mocks.rpc.mockResolvedValue({ data: true, error: null });
  expect(await configureCardPinAction(pin)).toMatchObject({ ok: true });
  expect(mocks.rpc).toHaveBeenCalledWith("set_initial_card_pin", { p_key_hash: "b".repeat(64), p_pin_proof: "d".repeat(64), p_session_hash: "b".repeat(64) });
  expect(mocks.save).toHaveBeenCalledOnce();
});
it("abre sesión con celular y PIN solo tras respuesta válida", async () => {
  expect(await loginCardWithPinAction({ phone: input.phone })).toMatchObject({ ok: false, error: { code: "VALIDATION_ERROR" } });
  expect(mocks.rpc).not.toHaveBeenCalled();
  const credentials = { phone: input.phone, pin: input.pin };
  mocks.rpc.mockResolvedValueOnce({ data: "invalid", error: null }).mockResolvedValueOnce({ data: "limited", error: null }).mockResolvedValueOnce({ data: "ok", error: null });
  expect(await loginCardWithPinAction(credentials)).toMatchObject({ ok: false, error: { code: "AUTH_REQUIRED" } });
  expect(await loginCardWithPinAction(credentials)).toMatchObject({ ok: false, error: { code: "RATE_LIMITED" } });
  expect(mocks.save).not.toHaveBeenCalled();
  expect(await loginCardWithPinAction(credentials)).toMatchObject({ ok: true, data: { destination: "/mi-tarjeta" } });
  expect(mocks.save).toHaveBeenCalledOnce();
  expect(mocks.rpc).toHaveBeenLastCalledWith("login_card_with_pin", { p_phone: "+51999000001", p_pin_proof: "d".repeat(64), p_session_hash: "b".repeat(64) });
});
it("cambia contacto únicamente desde la cookie y con revisión, sin aceptar UUID libres", async () => {
  expect(await changeCardContactAction({ phone: input.phone, expectedRevision: 1 })).toMatchObject({ ok: false, error: { code: "AUTH_REQUIRED" } });
  mocks.read.mockResolvedValue("a".repeat(64));
  expect(await changeCardContactAction({ phone: input.phone, expectedRevision: 1, customerId: card.customerId })).toMatchObject({ ok: false, error: { code: "VALIDATION_ERROR" } });
  expect(await changeCardContactAction({ phone: input.phone, expectedRevision: 1 })).toMatchObject({ ok: true });
  expect(mocks.rpc).toHaveBeenCalledWith("update_card_phone_by_key", { p_key_hash: "b".repeat(64), p_phone: "+51999000001", p_expected_revision: 1 });
});
it("olvidar el acceso no invoca Auth ni modifica tarjeta o progreso", async () => {
  expect(await forgetCardAction()).toMatchObject({ ok: true }); expect(mocks.clear).toHaveBeenCalledOnce();
  expect(mocks.rpc).not.toHaveBeenCalled();
});
