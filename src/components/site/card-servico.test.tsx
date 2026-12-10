import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { CardServico } from "./card-servico";

describe("card servico", () => {
  it("renders the full featured and compact forms", () => {
    render(
      <>
        <CardServico
          numero="01"
          titulo="Avaliação auditiva"
          texto="Antes de tratar, entender."
          href="/servicos/avaliacao-auditiva"
          destaque={{ convite: "Saiba como funciona" }}
        />
        <CardServico
          numero="02"
          titulo="Aparelho auditivo"
          texto="Seleção, adaptação e acompanhamento de aparelhos Beltone."
          href="/aparelhos-auditivos"
        />
      </>,
    );

    // Destaque: pílula, número, título, texto e o convite com seta; o cartão é um link só.
    const destaque = screen.getByRole("link", { name: /Avaliação auditiva/ });
    expect(destaque).toHaveAttribute("href", "/servicos/avaliacao-auditiva");
    expect(within(destaque).getByText("Em destaque")).toHaveAttribute("data-destaque");
    expect(destaque.querySelector("[data-numero]")).toHaveTextContent("01");
    expect(within(destaque).getByRole("heading", { level: 3 })).toHaveTextContent(
      "Avaliação auditiva",
    );
    expect(destaque).toHaveTextContent("Antes de tratar, entender.");
    expect(destaque).toHaveTextContent("Saiba como funciona→");

    // Comum: número, título, texto e seta.
    const comum = screen.getByRole("link", { name: /Aparelho auditivo/ });
    expect(comum).toHaveAttribute("href", "/aparelhos-auditivos");
    expect(comum.querySelector("[data-numero]")).toHaveTextContent("02");
    expect(within(comum).getByRole("heading", { level: 3 })).toHaveTextContent("Aparelho auditivo");
    const texto = comum.querySelector("[data-texto]");
    expect(texto).toHaveTextContent("Seleção, adaptação e acompanhamento de aparelhos Beltone.");
    const seta = comum.querySelector('[data-arrow][aria-hidden="true"]');
    expect(seta).toHaveTextContent("→");
    expect(seta).toHaveClass("text-accent");

    // Forma compacta do celular: número e texto só aparecem a partir de md;
    // título e seta ficam sempre, na mesma linha.
    for (const soDesktop of [comum.querySelector("[data-numero]"), texto]) {
      expect(soDesktop).toHaveClass("hidden");
      expect(soDesktop?.className).toMatch(/\bmd:block\b/);
    }
    expect(seta).not.toHaveClass("hidden");
    expect(seta?.parentElement).toBe(
      within(comum).getByRole("heading", { level: 3 }).parentElement,
    );
  });
});
