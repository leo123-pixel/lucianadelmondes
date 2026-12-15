import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import type { PostResumo } from "@/lib/blog/listar";
import { ContinueLendo } from "./continue-lendo";

function resumo(slug: string, titulo: string, categoria: PostResumo["categoria"]): PostResumo {
  return {
    slug,
    titulo,
    tituloCapa: titulo,
    resumo: "Resumo.",
    categoria,
    minutos: 5,
    publicadoEm: "2026-11-25T12:00:00Z",
    capa: null,
  };
}

const relacionados = [
  resumo(
    "como-ler-um-audiograma-sem-precisar-de-traducao",
    "Como ler um audiograma sem precisar de tradução",
    {
      nome: "Perda auditiva",
      slug: "perda-auditiva",
    },
  ),
  resumo("zumbido-no-ouvido-quando-investigar", "Zumbido no ouvido: quando investigar", {
    nome: "Zumbido",
    slug: "zumbido",
  }),
  resumo("sem-categoria", "Um artigo sem categoria", null),
];

describe("blog continue lendo", () => {
  it("shows category and title linking to the post", () => {
    render(<ContinueLendo artigos={relacionados} />);
    const secao = screen.getByRole("region", { name: "Continue lendo" });
    expect(within(secao).getByRole("heading", { level: 2 })).toHaveTextContent(/^Continue lendo$/);

    const cartoes = within(secao).getAllByRole("link");
    expect(cartoes.map((c) => c.getAttribute("href"))).toEqual([
      "/blog/como-ler-um-audiograma-sem-precisar-de-traducao",
      "/blog/zumbido-no-ouvido-quando-investigar",
      "/blog/sem-categoria",
    ]);
    expect(cartoes[0]!.querySelector("[data-relacionado-categoria]")).toHaveTextContent(
      /^Perda auditiva$/,
    );
    expect(within(cartoes[0]!).getByRole("heading", { level: 3 })).toHaveTextContent(
      /^Como ler um audiograma sem precisar de tradução$/,
    );
    expect(cartoes[1]!.querySelector("[data-relacionado-categoria]")).toHaveTextContent(
      /^Zumbido$/,
    );
    expect(within(cartoes[1]!).getByRole("heading", { level: 3 })).toHaveTextContent(
      /^Zumbido no ouvido: quando investigar$/,
    );
    // Sem categoria, só o título.
    expect(cartoes[2]!.querySelector("[data-relacionado-categoria]")).toBeNull();
    expect(cartoes[2]).toHaveTextContent(/^Um artigo sem categoria$/);
    // Só categoria e título: nem resumo nem minutos.
    expect(secao).not.toHaveTextContent("Resumo.");
    expect(secao).not.toHaveTextContent("min");
  });

  it("renders nothing without other posts", () => {
    const { container } = render(<ContinueLendo artigos={[]} />);
    expect(container).toBeEmptyDOMElement();
    expect(screen.queryByText("Continue lendo")).toBeNull();
  });
});
