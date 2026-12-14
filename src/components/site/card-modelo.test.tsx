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
      "slug" | "nome" | "rotulo" | "resumo" | "indicadoPara" | "foto" | "comLink"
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
    expect(link).toHaveTextContent("[Foto oficial Beltone Envision]");
  });

  it("without link renders no link and no quero conhecer", () => {
    render(<CardModelo {...envision} comLink={false} />);
    expect(screen.queryByRole("link")).toBeNull();
    expect(screen.queryByText(/Quero conhecer/)).toBeNull();
    expect(screen.getByRole("heading", { name: "Beltone Envision" })).toBeVisible();
  });

  it("shows indicado para when there is one and nothing otherwise", () => {
    const { container, rerender } = render(
      <CardModelo {...envision} indicadoPara="Quem quer o que há de mais novo na linha" />,
    );
    expect(
      screen.getByText("Indicado para: Quem quer o que há de mais novo na linha"),
    ).toBeVisible();
    rerender(<CardModelo {...envision} />);
    expect(container).not.toHaveTextContent("Indicado para");
  });

  it("shows the marker with the model name, or the official photo on a white panel", () => {
    const { container, rerender } = render(<CardModelo {...envision} />);
    expect(screen.getByText("[Foto oficial Beltone Envision]")).toBeVisible();
    expect(container.querySelector("[data-painel-foto]")).toHaveAttribute(
      "data-painel-foto",
      "marcador",
    );
    rerender(
      <CardModelo
        {...envision}
        foto={{ src: "/beltone/modelos/beltone-envision/01.webp", alt: "Beltone Envision azul" }}
      />,
    );
    expect(screen.getByRole("img", { name: "Beltone Envision azul" })).toBeVisible();
    expect(container).not.toHaveTextContent("[Foto oficial");
    expect(container.querySelector("[data-painel-foto]")).toHaveAttribute(
      "data-painel-foto",
      "branco",
    );
  });
});
