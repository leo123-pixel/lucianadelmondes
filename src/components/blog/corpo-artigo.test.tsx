import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { CorpoArtigo, ID_TEXTO_ARTIGO } from "./corpo-artigo";

const html = [
  "<p>Pedir para repetir várias vezes ao dia não é falta de atenção.</p>",
  "<h2>1. Você pede para repetirem</h2>",
  "<p>[Texto do artigo.]</p>",
  '<figure><img src="/img/blog/audiograma-ilustrativo.svg" alt="Audiograma ilustrativo com queda nas frequências agudas" width="600" height="220">',
  "<figcaption>Fig. 01 · Audiograma ilustrativo · queda nas frequências agudas</figcaption></figure>",
].join("");

describe("blog corpo artigo", () => {
  it("renders the html it receives inside an article with the id the reading bar uses", () => {
    render(<CorpoArtigo html={html} />);
    const artigo = screen.getByRole("article");
    expect(artigo).toHaveAttribute("id", ID_TEXTO_ARTIGO);
    expect(document.getElementById("texto-do-artigo")).toBe(artigo);

    expect(within(artigo).getByRole("heading", { level: 2 })).toHaveTextContent(
      /^1\. Você pede para repetirem$/,
    );
    expect(within(artigo).getByText("[Texto do artigo.]").tagName).toBe("P");
    const figura = within(artigo).getByRole("figure");
    const img = within(figura).getByRole("img", {
      name: "Audiograma ilustrativo com queda nas frequências agudas",
    });
    expect(img).toHaveAttribute("src", "/img/blog/audiograma-ilustrativo.svg");
    expect(figura.querySelector("figcaption")).toHaveTextContent(
      /^Fig\. 01 · Audiograma ilustrativo · queda nas frequências agudas$/,
    );
    // O HTML entra como veio, sem embrulho a mais entre o article e o texto.
    expect(artigo.innerHTML).toBe(html);
  });
});
