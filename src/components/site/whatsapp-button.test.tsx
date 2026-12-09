import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { WhatsAppButton } from "./whatsapp-button";

vi.mock("next/navigation", () => ({ usePathname: () => "/aparelhos-auditivos/serene" }));

afterEach(() => {
  delete window.dataLayer;
});

describe("whatsapp button", () => {
  it("opens wa.me with the page message", () => {
    render(
      <WhatsAppButton
        phone="5567991272015"
        message="Olá! Quero conhecer o Beltone Serene & entender se ele serve para mim."
      />,
    );
    const link = screen.getByRole("link", { name: "Conversar no WhatsApp" });
    const url = new URL(link.getAttribute("href") ?? "");
    expect(`${url.origin}${url.pathname}`).toBe("https://wa.me/5567991272015");
    expect(url.searchParams.get("text")).toBe(
      "Olá! Quero conhecer o Beltone Serene & entender se ele serve para mim.",
    );
    expect(link).toHaveAttribute("target", "_blank");
    expect(link).toHaveAttribute("rel", expect.stringContaining("noopener"));
  });

  it("tracks whatsapp_click with the path", () => {
    render(<WhatsAppButton phone="5567991272015" />);
    const link = screen.getByRole("link", { name: "Conversar no WhatsApp" });
    // Sem clique, nenhum evento.
    expect(window.dataLayer ?? []).toEqual([]);
    fireEvent.click(link);
    expect(window.dataLayer).toEqual([
      { event: "whatsapp_click", path: "/aparelhos-auditivos/serene" },
    ]);
  });
});
