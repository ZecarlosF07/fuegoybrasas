import { render, screen } from "@testing-library/react";
import { expect, it } from "vitest";

import { CatalogVisit } from "./catalog-visit";
import { catalogFixture } from "../tests/fixtures";

const officialLocation = {
  ...catalogFixture.configuration,
  locationVerified: true,
  address: "Fuego y Brasas — ubicación confirmada en Google Maps (-14.04883, -75.70694)",
  mapsUrl: "https://www.google.com/maps/dir/?api=1&destination=-14.04883%2C-75.70694&fbclid=tracking",
};

it("muestra un mapa diferido y la ruta al punto confirmado sin publicar coordenadas como dirección", () => {
  render(<CatalogVisit catalog={{ ...catalogFixture, configuration: officialLocation }} />);
  const frame = screen.getByTitle("Mapa de ubicación de Fuego y Brasas en Parcona");
  const map = new URL(frame.getAttribute("src") ?? "");
  expect(map.origin + map.pathname).toBe("https://www.openstreetmap.org/export/embed.html");
  expect(map.searchParams.get("marker")).toBe("-14.04883,-75.70694");
  expect(frame).toHaveAttribute("loading", "lazy");
  expect(screen.getByRole("link", { name: "Cómo llegar en Google Maps" })).toHaveAttribute("href", "https://www.google.com/maps/dir/?api=1&destination=-14.04883%2C-75.70694");
  expect(screen.getByText("Parcona, Ica")).toBeVisible();
  expect(screen.queryByText(/ubicación confirmada en Google Maps/i)).not.toBeInTheDocument();
});

it.each([
  { locationVerified: false, mapsUrl: officialLocation.mapsUrl },
  { locationVerified: true, mapsUrl: "https://example.com/?destination=-14.04883,-75.70694" },
])("omite mapa y enlace de ubicaciones no verificadas o de origen no permitido", (configuration) => {
  render(<CatalogVisit catalog={{ ...catalogFixture, configuration: { ...officialLocation, ...configuration } }} />);
  expect(screen.queryByTitle(/Mapa de ubicación/)).not.toBeInTheDocument();
  expect(screen.queryByRole("link", { name: /Cómo llegar/ })).not.toBeInTheDocument();
});
