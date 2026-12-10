import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { WhatsAppButton } from "@/components/site/whatsapp-button";
import { DEFAULT_WHATSAPP_MESSAGE, WHATSAPP_MESSAGES } from "./whatsapp";

const nav = vi.hoisted(() => ({ path: "/" }));
vi.mock("next/navigation", () => ({ usePathname: () => nav.path }));

function messageOnScreen() {
  const link = screen.getByRole("link", { name: "Conversar no WhatsApp" });
  return new URL(link.getAttribute("href") ?? "").searchParams.get("text");
}

describe("whatsapp messages", () => {
  it("uses the page message and the default elsewhere", () => {
    // Página com mensagem própria: a avaliação auditiva.
    nav.path = "/servicos/avaliacao-auditiva";
    const { unmount } = render(<WhatsAppButton phone="5567991272015" />);
    expect(messageOnScreen()).toBe(WHATSAPP_MESSAGES["/servicos/avaliacao-auditiva"]);
    expect(messageOnScreen()).toMatch(/avaliação auditiva/);
    expect(messageOnScreen()).not.toBe(DEFAULT_WHATSAPP_MESSAGE);
    unmount();

    // Tampões, com barra final no caminho.
    nav.path = "/servicos/tampoes-personalizados/";
    const second = render(<WhatsAppButton phone="5567991272015" />);
    expect(messageOnScreen()).toMatch(/tampões personalizados/);
    second.unmount();

    // Página sem mensagem própria: a padrão.
    nav.path = "/contato";
    render(<WhatsAppButton phone="5567991272015" />);
    expect(messageOnScreen()).toBe(DEFAULT_WHATSAPP_MESSAGE);
  });
});
