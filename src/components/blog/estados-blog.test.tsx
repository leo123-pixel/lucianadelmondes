import { render, screen } from "@testing-library/react";
import type { ReactNode } from "react";
import { describe, expect, it, vi } from "vitest";
import { SITE } from "@/content/site";
import { DEFAULT_WHATSAPP_MESSAGE, whatsappHref } from "@/content/whatsapp";
import { EstadoBlog } from "./estados-blog";

// O número do WhatsApp vem de settings; aqui, o padrão do site.
vi.mock("@/components/site/com-settings", () => ({
  ComSettings: ({ children }: { children: (s: typeof SITE) => ReactNode }) => children(SITE),
}));

function estado() {
  return document.querySelector("[data-estado]")!;
}

describe("blog estados", () => {
  it("shows ainda nao ha artigos publicados when the blog is empty", () => {
    render(<EstadoBlog tipo="vazio" />);
    expect(estado()).toHaveAttribute("data-estado", "vazio");
    expect(screen.getByText("Ainda não há artigos publicados.")).toBeVisible();
    expect(screen.queryByRole("link")).toBeNull();
  });

  it("shows nenhum artigo encontrado with the link to all posts", () => {
    render(<EstadoBlog tipo="sem-resultado" />);
    expect(estado()).toHaveAttribute("data-estado", "sem-resultado");
    expect(screen.getByText("Nenhum artigo encontrado.")).toBeVisible();
    expect(screen.getAllByRole("link")).toHaveLength(1);
    expect(screen.getByRole("link", { name: /Ver todos os artigos/ })).toHaveAttribute(
      "href",
      "/blog",
    );
  });

  it("shows the unavailable message with scheduling and whatsapp", () => {
    render(<EstadoBlog tipo="indisponivel" />);
    expect(estado()).toHaveAttribute("data-estado", "indisponivel");
    expect(screen.getByText("Não conseguimos carregar os artigos agora.")).toBeVisible();
    expect(screen.getByRole("link", { name: /Agende sua avaliação auditiva/ })).toHaveAttribute(
      "href",
      "/agendar?tipo=avaliacao-auditiva",
    );
    const whatsapp = screen.getByRole("link", { name: /Falar no WhatsApp/ });
    expect(whatsapp).toHaveAttribute("href", whatsappHref(SITE.whatsapp, DEFAULT_WHATSAPP_MESSAGE));
    expect(whatsapp).toHaveAttribute("target", "_blank");
    expect(screen.queryByRole("link", { name: /Ver todos os artigos/ })).toBeNull();
  });
});
