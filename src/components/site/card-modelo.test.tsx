import { render, screen } from "@testing-library/react";
import { describe, expect, expectTypeOf, it } from "vitest";
import { CardModelo, type CardModeloProps } from "./card-modelo";

const envision: CardModeloProps = {
  slug: "beltone-envision",
  nome: "Beltone Envision",
  rotulo: "Lançamento",
  resumo: "Tecnologia inteligente para transformar o barulho do dia em clareza.",
};

describe("card modelo", () => {
  it("props have no price field", () => {
    expectTypeOf<CardModeloProps>().not.toHaveProperty("preco");
    expectTypeOf<CardModeloProps>().not.toHaveProperty("price");
    expectTypeOf<CardModeloProps>().not.toHaveProperty("valor");
    // As chaves aceitas são exatamente estas.
    expectTypeOf<keyof CardModeloProps>().toEqualTypeOf<
      "slug" | "nome" | "rotulo" | "resumo" | "foto"
    >();
    // @ts-expect-error: preço não é uma prop do cartão.
    render(<CardModelo {...envision} preco={4990} />);
    expect(document.body).not.toHaveTextContent(/4990|R\$/);
  });

  it("links to the model page", () => {
    render(<CardModelo {...envision} />);
    const link = screen.getByRole("link", { name: /Quero conhecer/ });
    expect(link).toHaveAttribute("href", "/aparelhos-auditivos/beltone-envision");
    expect(link).toContainElement(screen.getByRole("heading", { name: "Beltone Envision" }));
    expect(link).toHaveTextContent("Lançamento");
    expect(link).toHaveTextContent("[Foto oficial Beltone: Beltone Envision]");
  });
});
