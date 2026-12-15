import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { listarBlog } from "./listar";
import type { BlogRepository, Categoria, PostLinha } from "./repository";

const NOW = new Date("2026-12-15T15:00:00Z");

const CATEGORIAS: Categoria[] = [
  { id: "c1", nome: "Perda auditiva", slug: "perda-auditiva" },
  { id: "c2", nome: "Zumbido", slug: "zumbido" },
];

let seq = 0;
function linha(slug: string, published_at: string, extra: Partial<PostLinha> = {}): PostLinha {
  seq += 1;
  return {
    id: `p${seq}`,
    slug,
    title: `Título ${slug}`,
    cover_title: null,
    excerpt: `Resumo ${slug}`,
    category_id: "c1",
    category_name: "Perda auditiva",
    category_slug: "perda-auditiva",
    reading_minutes: 5,
    published_at,
    cover_path: null,
    cover_alt: null,
    ...extra,
  };
}

/** Dia `d` de novembro de 2026, ao meio-dia UTC. */
const dia = (d: number) => `2026-11-${String(d).padStart(2, "0")}T12:00:00Z`;

type Pedido = Parameters<BlogRepository["listar"]>[0];

/**
 * Repositório em memória: devolve as linhas dadas como se fossem a resposta do banco,
 * inclusive as que o banco não deveria devolver, e guarda cada pedido.
 */
function repoEmMemoria(linhas: PostLinha[], total = linhas.length) {
  const pedidos: Pedido[] = [];
  const repo: BlogRepository = {
    listar: async (p) => {
      pedidos.push(p);
      return { linhas, total };
    },
    categorias: async () => CATEGORIAS,
    porSlug: async () => null,
    candidatosRelacionados: async () => [],
  };
  return { repo, pedidos };
}

/** Linhas que nunca vão ao ar, mesmo vindas do banco (L-013). */
const DESCARTAR = [
  linha("rascunho", dia(30), { status: "draft" }),
  linha("agendado", dia(29), { status: "scheduled" }),
  linha("futuro", "2026-12-16T12:00:00Z", { status: "published" }),
  linha("futuro-sem-status", "2026-12-20T12:00:00Z"),
  linha("sem-data", null as unknown as string, { status: "published" }),
];

beforeEach(() => {
  vi.stubEnv("NEXT_PUBLIC_SITE_URL", "http://localhost:3000");
  vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "http://127.0.0.1:54321");
  vi.stubEnv("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY", "chave-publica-de-teste");
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

describe("blog listar", () => {
  it("drops posts not published or with a future date", async () => {
    const { repo } = repoEmMemoria([...DESCARTAR, linha("ok", dia(10), { status: "published" })]);
    const r = await listarBlog({ categoria: null, q: null, pagina: 1 }, repo, NOW);
    if (r.estado !== "ok") throw new Error(r.estado);
    expect(r.destaque?.slug).toBe("ok");
    expect(r.artigos).toEqual([]);
  });

  it("orders the posts newest first", async () => {
    const { repo } = repoEmMemoria([
      linha("meio", dia(15)),
      linha("antigo", dia(1)),
      linha("novo", dia(28)),
      linha("recente", dia(20)),
    ]);
    const r = await listarBlog({ categoria: null, q: null, pagina: 1 }, repo, NOW);
    if (r.estado !== "ok") throw new Error(r.estado);
    expect([r.destaque?.slug, ...r.artigos.map((a) => a.slug)]).toEqual([
      "novo",
      "recente",
      "meio",
      "antigo",
    ]);
  });

  it("shows the newest post as destaque only on page 1 without filter or search", async () => {
    const oito = [1, 2, 3, 4, 5, 6, 7, 8].map((d) => linha(`a${d}`, dia(d)));

    // Página 1 sem filtro: pede 7, o mais novo é o destaque e a grade não o repete.
    const p1 = repoEmMemoria(oito.slice(1).reverse(), 8);
    const r1 = await listarBlog({ categoria: null, q: null, pagina: 1 }, p1.repo, NOW);
    if (r1.estado !== "ok") throw new Error(r1.estado);
    expect(p1.pedidos).toEqual([{ categoria: null, q: null, offset: 0, limit: 7 }]);
    expect(r1.destaque?.slug).toBe("a8");
    expect(r1.artigos.map((a) => a.slug)).toEqual(["a7", "a6", "a5", "a4", "a3", "a2"]);
    expect(r1.paginas).toBe(2);

    // Página 2: sem destaque, a partir do oitavo.
    const p2 = repoEmMemoria([oito[0]!], 8);
    const r2 = await listarBlog({ categoria: null, q: null, pagina: 2 }, p2.repo, NOW);
    if (r2.estado !== "ok") throw new Error(r2.estado);
    expect(p2.pedidos).toEqual([{ categoria: null, q: null, offset: 7, limit: 6 }]);
    expect(r2.destaque).toBeNull();
    expect(r2.artigos.map((a) => a.slug)).toEqual(["a1"]);

    // Com categoria ou com busca: sem destaque, 6 por página.
    for (const params of [
      { categoria: "zumbido", q: null, pagina: 1 },
      { categoria: null, q: "audição", pagina: 1 },
    ]) {
      const f = repoEmMemoria(oito.slice(2).reverse(), 6);
      const rf = await listarBlog(params, f.repo, NOW);
      if (rf.estado !== "ok") throw new Error(rf.estado);
      expect(f.pedidos[0]).toMatchObject({ offset: 0, limit: 6 });
      expect(rf.destaque).toBeNull();
      expect(rf.artigos).toHaveLength(6);
    }
  });

  it("keeps the order of relevance under a search", async () => {
    const { repo, pedidos } = repoEmMemoria([linha("titulo", dia(2)), linha("texto", dia(20))]);
    const r = await listarBlog({ categoria: "zumbido", q: "audicao", pagina: 1 }, repo, NOW);
    if (r.estado !== "ok") throw new Error(r.estado);
    expect(pedidos).toEqual([{ categoria: "zumbido", q: "audicao", offset: 0, limit: 6 }]);
    expect(r.artigos.map((a) => a.slug)).toEqual(["titulo", "texto"]);
    expect(r.q).toBe("audicao");
    expect(r.categoriaAtual).toEqual(CATEGORIAS[1]);
  });

  it("shows every category for an unknown category", async () => {
    const { repo, pedidos } = repoEmMemoria([linha("a", dia(2)), linha("b", dia(1))]);
    const r = await listarBlog({ categoria: "nao-existe", q: null, pagina: 1 }, repo, NOW);
    if (r.estado !== "ok") throw new Error(r.estado);
    expect(pedidos).toEqual([{ categoria: null, q: null, offset: 0, limit: 7 }]);
    expect(r.categoriaAtual).toBeNull();
    expect(r.categorias).toEqual(CATEGORIAS);
    expect(r.destaque?.slug).toBe("a");
  });

  it("answers fora for a page beyond the last", async () => {
    // Além da última página o banco não devolve linha nenhuma, e o total vem 0.
    const { repo } = repoEmMemoria([], 0);
    expect(await listarBlog({ categoria: null, q: null, pagina: 3 }, repo, NOW)).toEqual({
      estado: "fora",
    });
    // Sem artigo nenhum, a página 1 existe e vem vazia.
    const vazio = await listarBlog({ categoria: null, q: null, pagina: 1 }, repo, NOW);
    expect(vazio).toMatchObject({ estado: "ok", destaque: null, artigos: [], paginas: 1 });
  });

  it("answers indisponivel when the repository fails", async () => {
    vi.spyOn(console, "warn").mockImplementation(() => {});
    const falha = new Error("banco fora");
    const base = repoEmMemoria([]).repo;
    for (const repo of [
      { ...base, listar: async () => Promise.reject(falha) },
      { ...base, categorias: async () => Promise.reject(falha) },
    ]) {
      expect(await listarBlog({ categoria: null, q: null, pagina: 1 }, repo, NOW)).toEqual({
        estado: "indisponivel",
      });
    }
  });

  it("maps a post to the card with cover title cover image and category", async () => {
    const { repo } = repoEmMemoria([
      linha("com-capa", dia(5), {
        cover_title: "O que o seu audiograma diz",
        cover_path: "capas/audiograma.webp",
        cover_alt: "Audiograma ilustrativo",
      }),
      linha("sem-categoria", dia(4), {
        category_id: null,
        category_name: null,
        category_slug: null,
        excerpt: null,
        reading_minutes: null,
      }),
    ]);
    const r = await listarBlog({ categoria: null, q: "audiograma", pagina: 1 }, repo, NOW);
    if (r.estado !== "ok") throw new Error(r.estado);
    expect(r.artigos).toEqual([
      {
        slug: "com-capa",
        titulo: "Título com-capa",
        tituloCapa: "O que o seu audiograma diz",
        resumo: "Resumo com-capa",
        categoria: { nome: "Perda auditiva", slug: "perda-auditiva" },
        minutos: 5,
        publicadoEm: dia(5),
        capa: {
          src: "http://127.0.0.1:54321/storage/v1/object/public/media/capas/audiograma.webp",
          alt: "Audiograma ilustrativo",
        },
      },
      {
        slug: "sem-categoria",
        titulo: "Título sem-categoria",
        tituloCapa: "Título sem-categoria",
        resumo: null,
        categoria: null,
        minutos: null,
        publicadoEm: dia(4),
        capa: null,
      },
    ]);
  });
});
