import { describe, expect, it } from "vitest";
import { limparHtml } from "./html";

describe("blog html", () => {
  it("removes script style iframe event attributes and javascript links", () => {
    const sujo = [
      "<p>Antes</p>",
      "<script>alert('x')</script>",
      "<style>p { color: red }</style>",
      '<iframe src="https://exemplo.com"></iframe>',
      '<p onclick="alert(1)">Clique</p>',
      '<img src="https://exemplo.com/a.jpg" alt="Audiograma" onerror="alert(2)">',
      '<a href="javascript:alert(3)">Link perigoso</a>',
      '<a href="JaVaScRiPt:alert(4)">Outro</a>',
    ].join("");
    const limpo = limparHtml(sujo);

    expect(limpo).not.toMatch(/<script|<style|<iframe/i);
    expect(limpo).not.toMatch(/alert|color: red/);
    expect(limpo).not.toMatch(/onclick|onerror/i);
    expect(limpo).not.toMatch(/javascript:/i);
    expect(limpo).toContain("<p>Antes</p>");
    expect(limpo).toContain("<p>Clique</p>");
    expect(limpo).toContain('<img src="https://exemplo.com/a.jpg" alt="Audiograma" />');
    // O link perigoso perde o endereço; o texto fica.
    expect(limpo).toContain("<a>Link perigoso</a>");
    expect(limpo).toContain("<a>Outro</a>");
  });

  it("keeps headings lists http links and figures with alt and caption", () => {
    const html = [
      "<h2>1. Você pede para repetir</h2>",
      "<h3>Sub</h3>",
      "<h4>Menor</h4>",
      "<p>Texto com <strong>ênfase</strong> e <em>itálico</em>.<br />Linha</p>",
      "<ul><li>Um</li></ul>",
      "<ol><li>Dois</li></ol>",
      "<blockquote>Citação</blockquote>",
      "<hr />",
      '<p><a href="https://www.who.int/">OMS</a> <a href="http://exemplo.com">Exemplo</a></p>',
      '<p><a href="mailto:contato@exemplo.com">E-mail</a> <a href="tel:+556700000000">Telefone</a></p>',
      '<figure><img src="https://exemplo.com/a.jpg" alt="Audiograma" width="600" height="400" />',
      "<figcaption>Legenda da figura</figcaption></figure>",
    ].join("");

    expect(limparHtml(html)).toBe(html);
  });

  it("drops tags and attributes outside the allowed list", () => {
    expect(limparHtml('<div class="x"><span style="color:red">Texto</span></div>')).toBe("Texto");
    expect(limparHtml('<p class="x" id="y">Texto</p>')).toBe("<p>Texto</p>");
    expect(limparHtml('<img src="data:image/png;base64,AAAA" alt="x" />')).toBe('<img alt="x" />');
  });

  it("keeps the figure of the example post with a relative src and the alt", () => {
    // A figura de "5 sinais" no seed: o desenho próprio em public/img/blog, com endereço relativo.
    const figura =
      '<figure><img src="/img/blog/audiograma-ilustrativo.svg" alt="Audiograma ilustrativo com queda nas frequências agudas" width="600" height="220">' +
      "<figcaption>Fig. 01 · Audiograma ilustrativo · queda nas frequências agudas</figcaption></figure>";

    expect(limparHtml(figura)).toBe(
      '<figure><img src="/img/blog/audiograma-ilustrativo.svg" alt="Audiograma ilustrativo com queda nas frequências agudas" width="600" height="220" />' +
        "<figcaption>Fig. 01 · Audiograma ilustrativo · queda nas frequências agudas</figcaption></figure>",
    );
  });

  it("turns null into empty text", () => {
    expect(limparHtml(null)).toBe("");
    expect(limparHtml("")).toBe("");
  });
});
