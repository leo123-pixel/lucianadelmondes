import { render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { Header } from "./header";

vi.mock("next/navigation", () => ({ usePathname: () => "/blog" }));

describe("header", () => {
  it("lists the menu in the capture order", () => {
    render(<Header />);
    const header = screen.getByRole("banner");

    // Ordem do desktop: logo, menu principal, CTA (o menu mobile fica de fora).
    const desktopLinks = within(header)
      .getAllByRole("link")
      .filter((link) => !link.closest("[data-mobile-menu]"))
      // Nome acessível: a logo é uma imagem, o nome começa pelo texto alternativo.
      .map(
        (link) =>
          link.getAttribute("aria-label") ??
          (link.querySelector("img")?.getAttribute("alt") ?? "") + link.textContent,
      );
    expect(desktopLinks).toEqual([
      "Plenitude Centro Auditivo, início",
      "A clínica",
      "Serviços",
      "Aparelhos auditivos",
      "Dúvidas",
      "Blog",
      "Contato",
      "Agendar avaliação",
    ]);

    expect(screen.getByRole("link", { name: "Agendar avaliação" })).toHaveAttribute(
      "href",
      "/whatsapp",
    );
    const nav = within(header).getByRole("navigation", { name: "Principal" });
    expect(within(nav).getByRole("link", { name: "Blog" })).toHaveAttribute("aria-current", "page");
    expect(within(nav).getByRole("link", { name: "Serviços" })).not.toHaveAttribute("aria-current");

    // "A+" e o botão do menu mobile também estão no Header.
    expect(
      within(header).getByRole("button", { name: "A+, aumentar o tamanho do texto" }),
    ).toBeVisible();
    expect(within(header).getByLabelText("Abrir menu")).toBeInTheDocument();
  });
});
