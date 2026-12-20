// @vitest-environment node
import { describe, expect, it } from "vitest";
import { baseDoSmoke, falhaDoSmoke, juntarUrl, lerSitemap, primeiroModeloEArtigo } from "./sitemap";

const HOST = "localhost:3100";

/** Um `/sitemap.xml` no formato que o Next gera a partir de `src/lib/seo/sitemap.ts`. */
function sitemap(urls: string[]) {
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...urls.map((u) => `<url>\n<loc>${u}</loc>\n</url>`),
    "</urlset>",
  ].join("\n");
}

describe("lerSitemap", () => {
  it("returns the path of every url", () => {
    const xml = sitemap([
      "http://localhost:3100/",
      "http://localhost:3100/a-clinica",
      "http://localhost:3100/aparelhos-auditivos/beltone-envision",
      "http://localhost:3100/blog/5-sinais-de-que-voce-nao-esta-ouvindo-bem",
      "http://localhost:3100/blog?categoria=perda-auditiva&amp;pagina=2",
    ]);
    expect(lerSitemap({ status: 200, xml, host: HOST })).toEqual([
      "/",
      "/a-clinica",
      "/aparelhos-auditivos/beltone-envision",
      "/blog/5-sinais-de-que-voce-nao-esta-ouvindo-bem",
      "/blog?categoria=perda-auditiva&pagina=2",
    ]);
  });

  it("fails when the response is not 200", () => {
    const xml = sitemap(["http://localhost:3100/"]);
    expect(() => lerSitemap({ status: 500, xml, host: HOST })).toThrow(
      "/sitemap.xml respondeu 500, não 200",
    );
    expect(() => lerSitemap({ status: 404, xml: "", host: HOST })).toThrow(/respondeu 404/);
  });

  it("fails when the sitemap has no url", () => {
    expect(() => lerSitemap({ status: 200, xml: sitemap([]), host: HOST })).toThrow(
      "/sitemap.xml não trouxe nenhuma URL",
    );
    expect(() => lerSitemap({ status: 200, xml: "", host: HOST })).toThrow(/nenhuma URL/);
  });

  it("fails on a url from another host and names it", () => {
    const xml = sitemap([
      "http://localhost:3100/",
      "https://outro-site.com.br/blog/artigo",
      "http://localhost:3100/contato",
    ]);
    expect(() => lerSitemap({ status: 200, xml, host: HOST })).toThrow(
      "https://outro-site.com.br/blog/artigo",
    );
    // A porta faz parte do host: o mesmo nome em outra porta é outro site.
    const outraPorta = sitemap(["http://localhost:3200/"]);
    expect(() => lerSitemap({ status: 200, xml: outraPorta, host: HOST })).toThrow(
      "http://localhost:3200/",
    );
  });

  it("lists a repeated url once", () => {
    const xml = sitemap([
      "http://localhost:3100/",
      "http://localhost:3100/blog",
      "http://localhost:3100/blog",
      "http://localhost:3100/",
    ]);
    expect(lerSitemap({ status: 200, xml, host: HOST })).toEqual(["/", "/blog"]);
  });
});

describe("primeiroModeloEArtigo", () => {
  const fixas = ["/", "/aparelhos-auditivos", "/aparelhos-auditivos/apps-e-acessorios", "/blog"];

  it("returns the first model and the first article", () => {
    expect(
      primeiroModeloEArtigo([
        ...fixas,
        "/aparelhos-auditivos/beltone-envision",
        "/aparelhos-auditivos/beltone-serene",
        "/blog/primeiro-artigo",
        "/blog/segundo-artigo",
      ]),
    ).toEqual({ modelo: "/aparelhos-auditivos/beltone-envision", artigo: "/blog/primeiro-artigo" });
  });

  it("says the model is missing", () => {
    // A página de apps e acessórios não é um modelo.
    expect(() => primeiroModeloEArtigo([...fixas, "/blog/primeiro-artigo"])).toThrow(
      /nenhum modelo/,
    );
  });

  it("says the article is missing", () => {
    // A listagem do blog e uma busca não são artigos.
    expect(() =>
      primeiroModeloEArtigo([...fixas, "/blog?q=zumbido", "/aparelhos-auditivos/beltone-envision"]),
    ).toThrow(/nenhum artigo/);
  });
});

describe("juntarUrl", () => {
  it("joins a base ending in a slash without a double slash", () => {
    expect(juntarUrl("https://www.exemplo.com.br/", "/blog")).toBe(
      "https://www.exemplo.com.br/blog",
    );
    expect(juntarUrl("https://www.exemplo.com.br//", "/")).toBe("https://www.exemplo.com.br/");
  });

  it("joins a base without a slash", () => {
    expect(juntarUrl("http://localhost:3100", "/robots.txt")).toBe(
      "http://localhost:3100/robots.txt",
    );
    expect(juntarUrl("http://localhost:3100", "contato")).toBe("http://localhost:3100/contato");
  });
});

describe("baseDoSmoke", () => {
  it("uses SMOKE_URL when set", () => {
    expect(baseDoSmoke({ SMOKE_URL: "https://www.exemplo.com.br" }, "http://localhost:3100")).toBe(
      "https://www.exemplo.com.br",
    );
  });

  it("uses the e2e address when SMOKE_URL is not set", () => {
    expect(baseDoSmoke({}, "http://localhost:3100")).toBe("http://localhost:3100");
    expect(baseDoSmoke({ SMOKE_URL: "" }, "http://localhost:3100")).toBe("http://localhost:3100");
  });
});

describe("falhaDoSmoke", () => {
  it("names the page and the status", () => {
    expect(falhaDoSmoke("/contato", 500)).toBe("/contato respondeu 500, não 200");
    expect(falhaDoSmoke("/blog/artigo", 404)).toBe("/blog/artigo respondeu 404, não 200");
    expect(falhaDoSmoke("/agendar", undefined)).toBe("/agendar respondeu sem resposta, não 200");
  });

  it("passes a page that answered 200", () => {
    expect(falhaDoSmoke("/", 200)).toBeNull();
  });
});
