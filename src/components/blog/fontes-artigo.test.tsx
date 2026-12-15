import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { FontesArtigo } from "./fontes-artigo";

describe("blog fontes artigo", () => {
  it("links a source with url and hides the block without sources", () => {
    const { container, rerender } = render(
      <FontesArtigo
        fontes={[
          {
            texto: "Organização Mundial da Saúde. World report on hearing.",
            url: "https://www.who.int/",
          },
          {
            texto:
              "[Referências científicas citadas no artigo, conforme o Código de Ética da Fonoaudiologia]",
            url: null,
          },
        ]}
      />,
    );
    const bloco = screen.getByRole("region", { name: "Fontes" });
    expect(within(bloco).getByRole("heading", { level: 2 })).toHaveTextContent(/^Fontes$/);
    const itens = within(bloco).getAllByRole("listitem");
    expect(itens).toHaveLength(2);

    const link = within(itens[0]!).getByRole("link", {
      name: "Organização Mundial da Saúde. World report on hearing.",
    });
    expect(link).toHaveAttribute("href", "https://www.who.int/");
    // Abre na mesma aba.
    expect(link).not.toHaveAttribute("target");

    expect(within(itens[1]!).queryByRole("link")).toBeNull();
    expect(itens[1]).toHaveTextContent(
      /^\[Referências científicas citadas no artigo, conforme o Código de Ética da Fonoaudiologia\]$/,
    );

    rerender(<FontesArtigo fontes={[]} />);
    expect(screen.queryByRole("region", { name: "Fontes" })).toBeNull();
    expect(container).toBeEmptyDOMElement();
  });
});
