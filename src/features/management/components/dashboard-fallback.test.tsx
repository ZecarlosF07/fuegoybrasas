import { render, screen } from "@testing-library/react";
import { expect, it, vi } from "vitest";

import { LoyaltyDashboard } from "./dashboard";
import { WeeklyOrderActivity } from "./weekly-order-activity";

vi.mock("../server/actions", () => ({ getCustomersAction: vi.fn(), getDashboardAction: vi.fn() }));

it("permite consultar los clientes cuando falla el resumen sin inventar métricas", () => {
  render(<LoyaltyDashboard initial={null} customers={{ customers: [], nextCursor: null }} />);
  expect(screen.getByRole("alert")).toHaveTextContent("Resumen no disponible");
  expect(screen.getByRole("button", { name: "Consultar clientes" })).toBeEnabled();
  expect(screen.queryByText("Clientes registrados")).not.toBeInTheDocument();
});

it("conserva la actividad semanal sin presentar incidencias desconocidas como cero", () => {
  render(<WeeklyOrderActivity openIncidents={null}
    activity={{ from: "2026-12-06", until: "2026-12-12", whatsappAttempts: 17, topItems: [] }} />);
  expect(screen.getByText("17")).toBeVisible();
  expect(screen.getByText("Sin datos disponibles")).toBeVisible();
});
