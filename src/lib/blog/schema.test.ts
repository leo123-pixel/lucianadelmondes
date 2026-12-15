import { describe, expect, it } from "vitest";
import type { Artigo } from "./artigo";
import { blogPosting, jsonLd } from "./schema";

const SITE_URL = "https://plenitudecentroauditivo.com.br";

function artigo(extra: Partial<Artigo> = {}): Artigo {
  return {
    id: "id-5-sinais",
    slug: "5-sinais-de-que-voce-nao-esta-ouvindo-bem",
    titulo: "5 sinais de que você não está ouvindo bem",
    tituloCapa: "5 sinais de que você não está ouvindo bem",
    resumo: "Pedir para repetir, aumentar o volume da TV e cansar em conversas.",
    categoria: { nome: "Perda auditiva", slug: "perda-auditiva" },
    publicadoEm: "2026-11-28T12:00:00Z",
    capa: null,
    html: "<p>[Texto do artigo.]</p>",
    autora: "Luciana Delmondes",
    minutos: 5,
    fontes: [],
    modelos: [],
    relacionados: [],
    seoTitle: null,
    seoDescription: null,
    atualizadoEm: "2026-11-29T10:00:00Z",
    ...extra,
  };
}

describe("blog schema", () => {
  it("builds a blogposting with every property", () => {
    expect(blogPosting(artigo(), SITE_URL)).toEqual({
      "@context": "https://schema.org",
      "@type": "BlogPosting",
      headline: "5 sinais de que você não está ouvindo bem",
      description: "Pedir para repetir, aumentar o volume da TV e cansar em conversas.",
      datePublished: "2026-11-28T12:00:00Z",
      dateModified: "2026-11-29T10:00:00Z",
      author: { "@type": "Person", name: "Luciana Delmondes", jobTitle: "Fonoaudióloga" },
      publisher: { "@type": "Organization", name: "Plenitude Centro Auditivo", url: SITE_URL },
      mainEntityOfPage:
        "https://plenitudecentroauditivo.com.br/blog/5-sinais-de-que-voce-nao-esta-ouvindo-bem",
      articleSection: "Perda auditiva",
      inLanguage: "pt-BR",
    });
    // Endereço do site com barra no fim não duplica a barra.
    expect(blogPosting(artigo(), `${SITE_URL}/`)).toMatchObject({
      mainEntityOfPage:
        "https://plenitudecentroauditivo.com.br/blog/5-sinais-de-que-voce-nao-esta-ouvindo-bem",
    });
  });

  it("uses the seo description and without an excerpt the start of the text", () => {
    expect(blogPosting(artigo({ seoDescription: "Descrição SEO" }), SITE_URL)).toMatchObject({
      description: "Descrição SEO",
    });
    const texto = "palavra ".repeat(40).trim();
    const semResumo = blogPosting(artigo({ resumo: null, html: `<p>${texto}</p>` }), SITE_URL);
    expect(semResumo).toMatchObject({ description: texto.slice(0, 155) });
  });

  it("has no article section without a category", () => {
    expect(blogPosting(artigo({ categoria: null }), SITE_URL)).not.toHaveProperty("articleSection");
  });

  it("adds image only with a cover", () => {
    const src = "http://127.0.0.1:54321/storage/v1/object/public/media/capas/sinais.webp";
    expect(blogPosting(artigo({ capa: { src, alt: "Audiograma" } }), SITE_URL)).toMatchObject({
      image: src,
    });
    expect(blogPosting(artigo(), SITE_URL)).not.toHaveProperty("image");
  });

  it("escapes a title with script so the tag does not close", () => {
    const obj = blogPosting(
      artigo({ titulo: 'Zumbido </script><script>alert("x")</script> & cia' }),
      SITE_URL,
    );
    const texto = jsonLd(obj);

    expect(texto).not.toMatch(/[<>&]/);
    expect(texto).toContain("\\u003c/script\\u003e");
    expect(texto).toContain("\\u0026 cia");
    expect(JSON.parse(texto)).toEqual(obj);
  });

  it("cuts the headline at 110 characters", () => {
    const longo = "a".repeat(111);
    const headline = (blogPosting(artigo({ titulo: longo }), SITE_URL) as { headline: string })
      .headline;
    expect(headline).toHaveLength(110);
    expect(headline).toBe("a".repeat(110));

    const exato = "b".repeat(110);
    expect(blogPosting(artigo({ titulo: exato }), SITE_URL)).toMatchObject({ headline: exato });
  });
});
