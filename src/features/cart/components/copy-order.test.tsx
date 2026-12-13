import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";

import { CopyOrder } from "./copy-order";

afterEach(() => { vi.unstubAllGlobals(); });
const message = { message: "2 × Mostrito\nSin ají\nSubtotal S/29.80", url: "", long: true };

it("copia el pedido completo y evita duplicaciones", async () => {
  const writeText = vi.fn().mockResolvedValue(undefined);
  vi.stubGlobal("navigator", { clipboard: { writeText } });
  render(<CopyOrder message={message} deadline={performance.now() + 10000} revision={1} />);
  const copy = screen.getByRole("button");
  fireEvent.click(copy);
  fireEvent.click(copy);
  expect(await screen.findByRole("status")).toHaveTextContent("Pedido copiado");
  expect(writeText).toHaveBeenCalledExactlyOnceWith(message.message);
});

it("rechaza la revisión vencida sin acceder al portapapeles", async () => {
  render(<CopyOrder message={message} deadline={0} revision={1} />);
  fireEvent.click(screen.getByRole("button"));
  expect(await screen.findByRole("alert")).toHaveTextContent("expiró");
});
