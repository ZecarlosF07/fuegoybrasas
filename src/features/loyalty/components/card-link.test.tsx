import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { StrictMode } from "react";
import { beforeEach, expect, it, vi } from "vitest";

import { OpenCardLink } from "./card-link";

const mocks = vi.hoisted(() => ({ open: vi.fn(), login: vi.fn() }));
vi.mock("../server/card-access-actions", () => ({ openCardLinkAction: mocks.open, loginCardWithPinAction: mocks.login }));
beforeEach(() => { vi.resetAllMocks(); window.history.replaceState(null, "", "/mi-tarjeta/acceso"); });
it("retira el secreto de la URL también en StrictMode y exige apertura explícita", async () => {
  window.history.replaceState(null, "", "/mi-tarjeta/acceso#tarjeta=" + "a".repeat(64));
  render(<StrictMode><OpenCardLink /></StrictMode>);
  await waitFor(() => expect(screen.getByRole("button", { name: "Abrir mi tarjeta" })).toBeVisible());
  expect(screen.queryByRole("heading", { name: "Iniciar sesión" })).not.toBeInTheDocument();
  expect(window.location.hash).toBe(""); expect(mocks.open).not.toHaveBeenCalled();
  fireEvent.click(screen.getByRole("button", { name: "Volver a iniciar sesión" }));
  expect(screen.getByRole("heading", { name: "Iniciar sesión" })).toBeVisible();
});
it("un teléfono en el fragmento no habilita acceso ni solicitudes automáticas", async () => {
  window.history.replaceState(null, "", "/mi-tarjeta/acceso#tarjeta=999000001");
  render(<OpenCardLink />);
  await waitFor(() => expect(window.location.hash).toBe(""));
  expect(screen.queryByRole("button", { name: "Abrir mi tarjeta" })).not.toBeInTheDocument();
  expect(screen.getByRole("textbox", { name: "Celular" })).toBeVisible();
  expect(mocks.open).not.toHaveBeenCalled();
  expect(mocks.login).not.toHaveBeenCalled();
  expect(screen.getByRole("link", { name: "Crear tarjeta" })).toHaveAttribute("href", "/mi-tarjeta/crear");
});
it("envía celular y PIN únicamente al pulsar iniciar sesión", async () => {
  mocks.login.mockResolvedValue({ ok: false, error: { code: "AUTH_REQUIRED", message: "Datos incorrectos" }, requestId: "fixture" });
  render(<OpenCardLink />);
  const phone = screen.getByRole("textbox", { name: "Celular" });
  expect(phone).toHaveAccessibleDescription("Código de Perú +51");
  expect(screen.queryByRole("combobox")).not.toBeInTheDocument();
  fireEvent.change(phone, { target: { value: "999000001" } });
  fireEvent.change(screen.getByLabelText("Tu PIN"), { target: { value: "081527" } });
  fireEvent.click(screen.getByRole("button", { name: "Iniciar sesión" }));
  await waitFor(() => expect(mocks.login).toHaveBeenCalledWith({ phone: "999000001", pin: "081527" }));
  expect(await screen.findByRole("alert")).toHaveTextContent("Datos incorrectos");
});
it("explica el premio junto al alta sin desplazar el acceso existente", () => {
  render(<OpenCardLink offer={{ enabled: true, target: 10, rewardName: "Mostrito de ⅛", termsVersion: "fyb-loyalty-v1" }} />);
  expect(screen.getByRole("heading", { name: "Iniciar sesión" })).toBeVisible();
  expect(screen.getByRole("region", { name: "Crear tarjeta" })).toHaveTextContent("10 sellos = 1 Mostrito de ⅛");
});
it("un segundo enlace en la misma página retira el fragmento y sustituye solo la clave pendiente", async () => {
  window.history.replaceState(null, "", "/mi-tarjeta/acceso#tarjeta=" + "a".repeat(64));
  mocks.open.mockResolvedValue({ ok: false, error: { code: "AUTH_REQUIRED", message: "Enlace anterior inválido" }, requestId: "fixture" });
  render(<StrictMode><OpenCardLink /></StrictMode>);
  fireEvent.click(await screen.findByRole("button", { name: "Abrir mi tarjeta" }));
  await waitFor(() => expect(screen.getByRole("alert")).toHaveTextContent("Enlace anterior inválido"));
  window.history.replaceState(null, "", "/mi-tarjeta/acceso#tarjeta=" + "b".repeat(64));
  fireEvent(window, new HashChangeEvent("hashchange"));
  await waitFor(() => expect(screen.queryByRole("alert")).not.toBeInTheDocument());
  expect(window.location.hash.length).toBe(0);
  expect(mocks.open).toHaveBeenCalledTimes(1);
  fireEvent.click(screen.getByRole("button", { name: "Abrir mi tarjeta" }));
  await waitFor(() => expect(mocks.open).toHaveBeenLastCalledWith("b".repeat(64)));
});
