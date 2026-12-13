import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { WhatsAppButton } from "./whatsapp-button";

let pathname = "/aparelhos-auditivos/serene";
vi.mock("next/navigation", () => ({ usePathname: () => pathname }));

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
    pathname = "/aparelhos-auditivos";
    render(<WhatsAppButton phone="5567991272015" />);
    const link = screen.getByRole("link", { name: "Conversar no WhatsApp" });
    // Sem clique, nenhum evento.
    expect(window.dataLayer ?? []).toEqual([]);
    fireEvent.click(link);
    expect(window.dataLayer).toEqual([{ event: "whatsapp_click", path: "/aparelhos-auditivos" }]);
  });

  it("gives way on a model page and shows everywhere else", () => {
    const shown = (path: string, message?: string) => {
      pathname = path;
      const { container, unmount } = render(
        <WhatsAppButton phone="5567991272015" {...(message ? { message } : {})} />,
      );
      const has = container.querySelector("[data-whatsapp]") !== null;
      unmount();
      return has;
    };
    // Página de modelo: o do layout some.
    expect(shown("/aparelhos-auditivos/beltone-serene")).toBe(false);
    expect(shown("/aparelhos-auditivos/beltone-serene/")).toBe(false);
    // A página do modelo desenha o seu, com mensagem explícita.
    expect(
      shown("/aparelhos-auditivos/beltone-serene", "Olá! Quero conhecer o Beltone Serene."),
    ).toBe(true);
    // Vitrine, apps e acessórios e as outras páginas: aparece.
    expect(shown("/aparelhos-auditivos")).toBe(true);
    expect(shown("/aparelhos-auditivos/apps-e-acessorios")).toBe(true);
    expect(shown("/")).toBe(true);
    expect(shown("/servicos/avaliacao-auditiva")).toBe(true);
    expect(shown("/lp/aparelhos-auditivos")).toBe(true);
  });
});
