import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { buscarArtigo } from "./artigo";
import type { BlogRepository, PostCompleto, PostLinha } from "./repository";

const NOW = new Date("2026-12-15T15:00:00Z");

/** Dia `d` de novembro de 2026, ao meio-dia UTC. */
const dia = (d: number) => `2026-11-${String(d).padStart(2, "0")}T12:00:00Z`;

function completo(slug: string, extra: Partial<PostCompleto> = {}): PostCompleto {
  return {
    id: `id-${slug}`,
    slug,
    title: `Título ${slug}`,
    cover_title: null,
    excerpt: `Resumo ${slug}`,
    category_id: "c-perda",
    category_name: "Perda auditiva",
    category_slug: "perda-auditiva",
    reading_minutes: 5,
    status: "published",
    published_at: dia(28),
    cover_path: null,
    cover_alt: null,
    content_html: "<p>[Texto do artigo.]</p>",
    author_name: "Luciana Delmondes",
    sources: [],
    seo_title: null,
    seo_description: null,
    updated_at: "2026-11-29T10:00:00Z",
    modelos: [],
    ...extra,
  };
}

function linha(id: string, categoria: string | null, publicado: string | null, status?: string) {
  return {
    id,
    slug: `artigo-${id}`,
    title: `Título ${id}`,
    cover_title: null,
    excerpt: null,
    category_id: categoria,
    category_name: categoria === "c-perda" ? "Perda auditiva" : categoria ? "Zumbido" : null,
    category_slug: categoria === "c-perda" ? "perda-auditiva" : categoria ? "zumbido" : null,
    reading_minutes: 3,
    status,
    published_at: publicado as string,
    cover_path: null,
    cover_alt: null,
  } satisfies PostLinha;
}

/**
 * Repositório em memória: devolve os posts dados como se fossem a resposta do banco,
 * inclusive os que o banco não deveria devolver (L-013).
 */
function repoEmMemoria(posts: PostCompleto[], candidatos: PostLinha[] = []): BlogRepository {
  return {
    listar: async () => ({ linhas: [], total: 0 }),
    categorias: async () => [],
    porSlug: async (slug) => posts.find((p) => p.slug === slug) ?? null,
    candidatosRelacionados: async () => candidatos,
  };
}

beforeEach(() => {
  vi.stubEnv("NEXT_PUBLIC_SITE_URL", "http://localhost:3000");
  vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "http://127.0.0.1:54321");
  vi.stubEnv("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY", "chave-publica-de-teste");
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

describe("blog artigo", () => {
  it("returns null for a post not published or with a future date", async () => {
    const repo = repoEmMemoria([
      completo("rascunho", { status: "draft", published_at: null }),
      completo("rascunho-com-data", { status: "draft", published_at: dia(10) }),
      completo("agendado", { status: "scheduled", published_at: "2026-12-20T12:00:00Z" }),
      completo("agendado-vencido", { status: "scheduled", published_at: dia(10) }),
      completo("futuro", { status: "published", published_at: "2026-12-15T15:00:01Z" }),
      completo("sem-data", { status: "published", published_at: null }),
      completo("no-ar", { status: "published", published_at: "2026-12-15T15:00:00Z" }),
    ]);

    for (const slug of [
      "rascunho",
      "rascunho-com-data",
      "agendado",
      "agendado-vencido",
      "futuro",
      "sem-data",
      "inexistente",
    ]) {
      expect(await buscarArtigo(slug, repo, NOW)).toBeNull();
    }
    // Publicado com a hora chegada (o próprio instante da requisição) vai ao ar.
    const noAr = await buscarArtigo("no-ar", repo, NOW);
    expect(noAr && noAr !== "indisponivel" ? noAr.slug : noAr).toBe("no-ar");
  });

  it("keeps only active models", async () => {
    const repo = repoEmMemoria([
      completo("com-modelos", {
        modelos: [
          { slug: "beltone-imagine", nome: "Beltone Imagine", ativo: true },
          { slug: "beltone-antigo", nome: "Beltone Antigo", ativo: false },
          { slug: "beltone-serene", nome: "Beltone Serene", ativo: true },
        ],
      }),
      completo("so-inativo", {
        modelos: [{ slug: "beltone-antigo", nome: "Beltone Antigo", ativo: false }],
      }),
    ]);

    const artigo = await buscarArtigo("com-modelos", repo, NOW);
    if (!artigo || artigo === "indisponivel") throw new Error(String(artigo));
    expect(artigo.modelos).toEqual([
      { slug: "beltone-imagine", nome: "Beltone Imagine" },
      { slug: "beltone-serene", nome: "Beltone Serene" },
    ]);

    const soInativo = await buscarArtigo("so-inativo", repo, NOW);
    if (!soInativo || soInativo === "indisponivel") throw new Error(String(soInativo));
    expect(soInativo.modelos).toEqual([]);
  });

  it("cleans the html and reads the minutes and the sources", async () => {
    const palavras = Array.from({ length: 401 }, (_, i) => `palavra${i}`).join(" ");
    const repo = repoEmMemoria([
      completo("sujo", {
        content_html: `<h2>Intertítulo</h2><script>alert(1)</script><p onclick="x()">${palavras}</p>`,
        reading_minutes: null,
        sources: [
          "Fonte em texto",
          { text: "OMS", url: "https://www.who.int/" },
          { text: "Perigosa", url: "javascript:alert(1)" },
          "",
        ],
      }),
      completo("com-minutos", { reading_minutes: 7 }),
    ]);

    const sujo = await buscarArtigo("sujo", repo, NOW);
    if (!sujo || sujo === "indisponivel") throw new Error(String(sujo));
    expect(sujo.html).toBe(`<h2>Intertítulo</h2><p>${palavras}</p>`);
    // 401 palavras e o intertítulo: 402 / 200, para cima.
    expect(sujo.minutos).toBe(3);
    expect(sujo.fontes).toEqual([
      { texto: "Fonte em texto", url: null },
      { texto: "OMS", url: "https://www.who.int/" },
      { texto: "Perigosa", url: null },
    ]);

    const comMinutos = await buscarArtigo("com-minutos", repo, NOW);
    if (!comMinutos || comMinutos === "indisponivel") throw new Error(String(comMinutos));
    expect(comMinutos.minutos).toBe(7);
  });

  it("maps the post to the page with author category cover and seo fields", async () => {
    const repo = repoEmMemoria([
      completo("cinco-sinais", {
        title: "5 sinais de que você não está ouvindo bem",
        cover_title: "Sinais de alerta",
        excerpt: "Resumo do artigo",
        cover_path: "capas/sinais.webp",
        cover_alt: "Ilustração de uma orelha",
        seo_title: "Título SEO",
        seo_description: "Descrição SEO",
        published_at: dia(28),
        updated_at: "2026-11-29T10:00:00Z",
      }),
    ]);

    const artigo = await buscarArtigo("cinco-sinais", repo, NOW);
    if (!artigo || artigo === "indisponivel") throw new Error(String(artigo));
    expect(artigo).toMatchObject({
      id: "id-cinco-sinais",
      slug: "cinco-sinais",
      titulo: "5 sinais de que você não está ouvindo bem",
      tituloCapa: "Sinais de alerta",
      resumo: "Resumo do artigo",
      categoria: { nome: "Perda auditiva", slug: "perda-auditiva" },
      autora: "Luciana Delmondes",
      publicadoEm: dia(28),
      atualizadoEm: "2026-11-29T10:00:00Z",
      capa: {
        src: "http://127.0.0.1:54321/storage/v1/object/public/media/capas/sinais.webp",
        alt: "Ilustração de uma orelha",
      },
      seoTitle: "Título SEO",
      seoDescription: "Descrição SEO",
    });
  });

  it("picks the related posts among the published candidates", async () => {
    const repo = repoEmMemoria(
      [completo("atual", { id: "atual", category_id: "c-perda" })],
      [
        linha("rascunho", "c-perda", dia(27), "draft"),
        linha("futuro", "c-perda", "2026-12-20T12:00:00Z", "published"),
        linha("sem-data", "c-perda", null, "published"),
        linha("mesma-antiga", "c-perda", dia(3), "published"),
        linha("outra-nova", "c-zumbido", dia(26), "published"),
        linha("atual", "c-perda", dia(28), "published"),
        linha("outra-media", "c-zumbido", dia(20), "published"),
      ],
    );

    const artigo = await buscarArtigo("atual", repo, NOW);
    if (!artigo || artigo === "indisponivel") throw new Error(String(artigo));
    expect(artigo.relacionados.map((r) => r.slug)).toEqual([
      "artigo-mesma-antiga",
      "artigo-outra-nova",
      "artigo-outra-media",
    ]);
    expect(artigo.relacionados[0]).toMatchObject({
      titulo: "Título mesma-antiga",
      categoria: { nome: "Perda auditiva", slug: "perda-auditiva" },
    });
  });

  it("has no related posts when no other post is published", async () => {
    const repo = repoEmMemoria(
      [completo("sozinho")],
      [linha("rascunho", "c-perda", dia(27), "draft")],
    );
    const artigo = await buscarArtigo("sozinho", repo, NOW);
    if (!artigo || artigo === "indisponivel") throw new Error(String(artigo));
    expect(artigo.relacionados).toEqual([]);
  });

  it("answers indisponivel when the repository fails", async () => {
    vi.spyOn(console, "warn").mockImplementation(() => {});
    const falha = new Error("banco fora");
    const base = repoEmMemoria([completo("atual")]);
    for (const repo of [
      { ...base, porSlug: async () => Promise.reject(falha) },
      { ...base, candidatosRelacionados: async () => Promise.reject(falha) },
    ]) {
      expect(await buscarArtigo("atual", repo, NOW)).toBe("indisponivel");
    }
  });
});
