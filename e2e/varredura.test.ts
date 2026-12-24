import { describe, expect, it } from "vitest";
import { textosDoHead } from "../src/lib/compliance/html";
import { rotasForaDaVarredura, termosDoHead } from "./varredura";

const pagina = (head: string) => `<!DOCTYPE html><html><head>${head}</head><body></body></html>`;

describe("varredura", () => {
  it("finds a term in the title the description the share texts and the structured data", () => {
    for (const [head, onde] of [
      ["<title>Teste gr&#xE1;tis | Plenitude</title>", "título"],
      ['<meta name="description" content="Aparelho com teste grátis"/>', "meta description"],
      ['<meta content="Um teste grátis" property="og:title">', "meta og:title"],
      ["<meta name='twitter:description' content='teste grátis'>", "meta twitter:description"],
      [
        '<script type="application/ld+json">{"@graph":[{"@type":"FAQPage","mainEntity":[{"text":"teste gr\\u00e1tis"}]}]}</script>',
        "dados estruturados",
      ],
    ]) {
      expect(termosDoHead("/x", pagina(head)), head).toEqual([`/x: "teste grátis" em ${onde}`]);
    }
    expect(termosDoHead("/x", pagina("<title>Dra. Luciana</title>"))).toEqual([
      '/x: "Dra." em título',
    ]);
  });

  it("accepts a clean page and ignores scripts and drawings", () => {
    const html = pagina(
      `<title>Clínica &amp; audição</title><meta name="description" content="Rua da Paz &gt; 468">
       <script>var x = "R$ 10"</script><svg><title>grátis</title></svg>
       <script type="application/ld+json">{"name":"Plenitude"}</script>`,
    );
    expect(termosDoHead("/", html)).toEqual([]);
    expect(textosDoHead(html)).toEqual([
      { onde: "título", texto: "Clínica & audição" },
      { onde: "meta description", texto: "Rua da Paz > 468" },
      { onde: "dados estruturados", texto: "Plenitude" },
    ]);
  });

  it("names a sitemap route it does not visit", () => {
    expect(rotasForaDaVarredura(["/", "/nova", "/contato"], ["/", "/contato", "/lp"])).toEqual([
      "/nova",
    ]);
  });
});
