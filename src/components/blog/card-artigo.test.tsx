import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import type { PostResumo } from "@/lib/blog/listar";
import { CardArtigo } from "./card-artigo";

const artigo: PostResumo = {
  slug: "como-ler-um-audiograma",
  titulo: "Como ler um audiograma sem precisar de tradução",
  tituloCapa: "O que o seu audiograma diz",
  resumo: "Frequências, decibéis e o que a curva diz sobre a sua rotina.",
  categoria: { nome: "Perda auditiva", slug: "perda-auditiva" },
  minutos: 6,
  publicadoEm: "2026-11-28T12:00:00Z",
  capa: null,
};

function cartao() {
  return screen.getByRole("link");
}

function capa() {
  return cartao().querySelector("[data-capa]")!;
}

describe("blog card artigo", () => {
  it("shows cover category minutes title and excerpt and links to the post", () => {
    render(<CardArtigo artigo={artigo} indice={0} />);
    const c = cartao();
    expect(c).toHaveAttribute("href", "/blog/como-ler-um-audiograma");
    expect(capa()).toHaveTextContent("O que o seu audiograma diz");
    expect(c.querySelector("[data-post-meta]")).toHaveTextContent(/^Perda auditiva · 6 min$/);
    expect(within(c).getByRole("heading", { level: 2 })).toHaveTextContent(
      "Como ler um audiograma sem precisar de tradução",
    );
    expect(c.querySelector("[data-post-resumo]")).toHaveTextContent(
      "Frequências, decibéis e o que a curva diz sobre a sua rotina.",
    );
    // Capa, depois meta, título e resumo, como na captura.
    const ordem = [...c.querySelectorAll("[data-capa], [data-post-meta], h2, [data-post-resumo]")];
    expect(ordem.map((e) => e.getAttribute("data-capa") ?? e.tagName)).toEqual([
      "branco",
      "P",
      "H2",
      "P",
    ]);
  });

  it("shows the cover title or else the title", () => {
    const { rerender } = render(<CardArtigo artigo={artigo} indice={0} />);
    expect(capa()).toHaveTextContent(/^O que o seu audiograma diz$/);
    // Com frase própria, a capa é lida; com o título repetido, fica só para os olhos.
    expect(capa().querySelector("p")).not.toHaveAttribute("aria-hidden");

    const semFrase = { ...artigo, tituloCapa: artigo.titulo };
    rerender(<CardArtigo artigo={semFrase} indice={0} />);
    expect(capa()).toHaveTextContent(/^Como ler um audiograma sem precisar de tradução$/);
    expect(capa().querySelector("p")).toHaveAttribute("aria-hidden", "true");
  });

  it("shows the cover image with its alt in place of the typographic cover", () => {
    const foto = {
      src: "http://127.0.0.1:54321/storage/v1/object/public/media/blog/audiograma.webp",
      alt: "Audiograma impresso sobre a mesa",
    };
    render(<CardArtigo artigo={{ ...artigo, capa: foto }} indice={1} />);
    const img = within(cartao()).getByRole("img", { name: "Audiograma impresso sobre a mesa" });
    expect(img).toHaveAttribute("src", foto.src);
    expect(capa()).toHaveAttribute("data-capa", "foto");
    // Sem capa tipográfica: nem a frase da capa nem cor de fundo.
    expect(capa()).not.toHaveTextContent("O que o seu audiograma diz");
    expect(cartao().querySelectorAll("[data-capa]")).toHaveLength(1);
  });

  it("paints the first six covers in the colors of the capture", () => {
    render(
      <>
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <CardArtigo key={i} artigo={{ ...artigo, slug: `a-${i}` }} indice={i} />
        ))}
      </>,
    );
    const capas = screen.getAllByRole("link").map((l) => l.querySelector("[data-capa]")!);
    // Primeira linha: branco, bronze, grafite; segunda: grafite, branco, bronze.
    expect(capas.map((c) => c.getAttribute("data-capa"))).toEqual([
      "branco",
      "bronze",
      "grafite",
      "grafite",
      "branco",
      "bronze",
    ]);
    expect(capas.map((c) => c.getAttribute("data-surface"))).toEqual([
      "light",
      "dark",
      "dark",
      "dark",
      "light",
      "dark",
    ]);
    // Bronze com texto off-white; grafite com o destaque da superfície escura (ouro);
    // branco com o destaque da superfície clara (bronze escurecido, AD-021).
    expect(capas[1]).toHaveClass("bg-bronze", "text-off-white");
    expect(capas[2]).toHaveClass("bg-grafite", "text-accent");
    expect(capas[0]).toHaveClass("bg-raised", "text-accent");
  });

  it("without category or excerpt shows no such lines", () => {
    render(<CardArtigo artigo={{ ...artigo, categoria: null, resumo: null }} indice={0} />);
    expect(cartao().querySelector("[data-post-meta]")).toHaveTextContent(/^6 min$/);
    expect(cartao().querySelector("[data-post-resumo]")).toBeNull();

    render(
      <CardArtigo
        artigo={{ ...artigo, slug: "b", categoria: null, minutos: null, resumo: null }}
        indice={1}
      />,
    );
    const segundo = screen.getAllByRole("link")[1]!;
    expect(segundo.querySelector("[data-post-meta]")).toBeNull();
    expect(within(segundo).getByRole("heading", { level: 2 })).toBeVisible();
  });
});
