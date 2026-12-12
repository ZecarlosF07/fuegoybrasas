"use server";

import { z } from "zod";

import { getCardAccessSettings } from "./access-settings";
import { clearCardKey, createCardKey, hashCardKey, readCardKey, saveCardKey } from "./card-session";
import { cardPinProof } from "./pin-proof";
import { cardSchema } from "../validation/dto";
import { cardKeySchema, changeContactSchema, configureCardPinSchema, loginCardPinSchema, registerCardWithPinSchema } from "../validation/schemas";
import { failure, success } from "@/contracts/services/result";
import { invalidInput, rpcResult, runServerWork } from "@/lib/server/results";
import { createPrivilegedSupabaseClient } from "@/lib/supabase/admin";

export async function registerCardAction(input: unknown) {
  return runServerWork(async (requestId) => {
    const parsed = registerCardWithPinSchema.safeParse(input);
    if (!parsed.success) return invalidInput(parsed.error, requestId);
    if (!getCardAccessSettings().ready) return failure({ code: "CONFIG_NOT_READY", message: "La tarjeta aún no está habilitada. Puedes pedir como invitado." }, requestId);
    const key = await readCardKey() ?? createCardKey();
    // Conservar la misma clave ante respuesta perdida; el alta por hash es idempotente.
    await saveCardKey(key);
    const value = parsed.data;
    return rpcResult(await createPrivilegedSupabaseClient().rpc("register_card_with_pin", {
      p_key_hash: hashCardKey(key), p_display_name: value.displayName, p_phone: value.phone,
      p_terms_version: value.termsVersion, p_terms_accepted: value.termsAccepted, p_pin_proof: cardPinProof(value.pin),
    }), cardSchema, requestId, true);
  }, true);
}
export async function openCardLinkAction(input: unknown) {
  return runServerWork(async (requestId) => {
    const parsed = cardKeySchema.safeParse(input);
    if (!parsed.success) return failure({ code: "AUTH_REQUIRED", message: "El enlace de tarjeta no es válido." }, requestId);
    const result = rpcResult(await createPrivilegedSupabaseClient().rpc("open_legacy_card", { p_key_hash: hashCardKey(parsed.data) }), z.boolean(), requestId);
    if (!result.ok) return result;
    if (!result.data) return failure({ code: "AUTH_REQUIRED", message: "El enlace ya no da acceso. Ingresa con tu celular y PIN o solicita ayuda en el local." }, requestId);
    await saveCardKey(parsed.data);
    return success({ destination: "/mi-tarjeta" }, requestId);
  });
}
export async function configureCardPinAction(input: unknown) {
  return runServerWork(async (requestId) => {
    const parsed = configureCardPinSchema.safeParse(input);
    if (!parsed.success) return invalidInput(parsed.error, requestId);
    const key = await readCardKey();
    if (!key) return failure({ code: "AUTH_REQUIRED", message: "Abre tu tarjeta antes de configurar el PIN." }, requestId);
    const session = createCardKey();
    const result = rpcResult(await createPrivilegedSupabaseClient().rpc("set_initial_card_pin", {
      p_key_hash: hashCardKey(key), p_pin_proof: cardPinProof(parsed.data.pin), p_session_hash: hashCardKey(session),
    }), z.boolean(), requestId, true);
    if (!result.ok) return result;
    if (result.data) await saveCardKey(session);
    return success(undefined, requestId);
  }, true);
}
export async function loginCardWithPinAction(input: unknown) {
  return runServerWork(async (requestId) => {
    const parsed = loginCardPinSchema.safeParse(input);
    if (!parsed.success) return invalidInput(parsed.error, requestId);
    const session = createCardKey();
    const result = rpcResult(await createPrivilegedSupabaseClient().rpc("login_card_with_pin", {
      p_phone: parsed.data.phone, p_pin_proof: cardPinProof(parsed.data.pin), p_session_hash: hashCardKey(session),
    }), z.enum(["ok", "invalid", "limited"]), requestId);
    if (!result.ok) return result;
    if (result.data === "limited") return failure({ code: "RATE_LIMITED", message: "Hay demasiados intentos. Espera 15 minutos antes de volver a intentar." }, requestId);
    if (result.data === "invalid") return failure({ code: "AUTH_REQUIRED", message: "El celular o el PIN no coinciden. Si todavía no tienes PIN, configúralo desde tu tarjeta abierta." }, requestId);
    await saveCardKey(session);
    return success({ destination: "/mi-tarjeta" }, requestId);
  });
}
export async function changeCardContactAction(input: unknown) {
  return runServerWork(async (requestId) => {
    const parsed = changeContactSchema.safeParse(input);
    if (!parsed.success) return invalidInput(parsed.error, requestId);
    const key = await readCardKey();
    if (!key) return failure({ code: "AUTH_REQUIRED", message: "Abre tu tarjeta antes de cambiar el contacto." }, requestId);
    return rpcResult(await createPrivilegedSupabaseClient().rpc("update_card_phone_by_key", {
      p_key_hash: hashCardKey(key), p_phone: parsed.data.phone, p_expected_revision: parsed.data.expectedRevision,
    }), cardSchema, requestId, true);
  }, true);
}
export async function forgetCardAction() {
  return runServerWork(async (requestId) => {
    const key = await readCardKey();
    if (key) {
      const result = rpcResult(await createPrivilegedSupabaseClient().rpc("close_card_pin_session", { p_key_hash: hashCardKey(key) }), z.boolean(), requestId, true);
      if (!result.ok) return result;
    }
    await clearCardKey();
    return success(undefined, requestId);
  });
}
