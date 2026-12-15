import { describe, expect, it } from "vitest";
import { criarRepositorio, urlDaCapa, type BlogClient } from "./repository";

type Resultado = { data: unknown; error: unknown };
type Chamada = { metodo: string; args: unknown[] };

/** Consulta falsa: guarda cada método chamado e resolve com o resultado dado. */
class ConsultaFalsa implements PromiseLike<Resultado> {
  chamadas: Chamada[] = [];
  constructor(
    readonly alvo: string,
    private readonly resultado: Resultado,
  ) {}
  private anota(metodo: string, args: unknown[]) {
    this.chamadas.push({ metodo, args });
    return this;
  }
  select = (...a: unknown[]) => this.anota("select", a);
  eq = (...a: unknown[]) => this.anota("eq", a);
  neq = (...a: unknown[]) => this.anota("neq", a);
  lte = (...a: unknown[]) => this.anota("lte", a);
  order = (...a: unknown[]) => this.anota("order", a);
  limit = (...a: unknown[]) => this.anota("limit", a);
  abortSignal = (...a: unknown[]) => this.anota("abortSignal", a);
  maybeSingle = (...a: unknown[]) => this.anota("maybeSingle", a);
  then<A = Resultado, B = never>(
    ok?: ((v: Resultado) => A | PromiseLike<A>) | null,
    falha?: ((e: unknown) => B | PromiseLike<B>) | null,
  ): PromiseLike<A | B> {
    return Promise.resolve(this.resultado).then(ok, falha);
  }
  /** Argumentos de cada chamada a um método, na ordem. */
  args(metodo: string) {
    return this.chamadas.filter((c) => c.metodo === metodo).map((c) => c.args);
  }
}

/** Cliente falso, sem rede: cada `from` ou `rpc` consome o próximo resultado da fila. */
function clienteFalso(resultados: Resultado[]) {
  const consultas: ConsultaFalsa[] = [];
  const proxima = (alvo: string) => {
    const resultado = resultados.shift();
    if (!resultado) throw new Error(`consulta inesperada: ${alvo}`);
    const consulta = new ConsultaFalsa(alvo, resultado);
    consultas.push(consulta);
    return consulta;
  };
  const client = {
    from: (tabela: string) => proxima(tabela),
    rpc: (fn: string, args: unknown) => {
      const consulta = proxima(`rpc:${fn}`);
      consulta.chamadas.push({ metodo: "rpc", args: [args] });
      return consulta;
    },
  };
  return { client: client as unknown as BlogClient, consultas };
}

const linhaRpc = {
  id: "p1",
  slug: "5-sinais",
  title: "5 sinais de que você não está ouvindo bem",
  cover_title: null,
  excerpt: "Quase ninguém percebe.",
  category_id: "c1",
  category_name: "Perda auditiva",
  category_slug: "perda-auditiva",
  reading_minutes: 5,
  published_at: "2026-11-28T12:00:00+00:00",
  cover_path: "capas/5-sinais.webp",
  cover_alt: "Audiograma ilustrativo",
  total: 9,
};

const linhaPost = {
  id: "p2",
  slug: "zumbido",
  title: "Zumbido no ouvido: quando investigar",
  cover_title: "Zumbido",
  excerpt: "Situações em que vale procurar uma avaliação.",
  category_id: "c4",
  reading_minutes: null,
  status: "published",
  published_at: "2026-11-14T12:00:00+00:00",
  category: { name: "Zumbido", slug: "zumbido" },
  cover: null,
};

describe("blog repository", () => {
  it("lists through list_published_posts with the category the search and the page", async () => {
    const { client, consultas } = clienteFalso([
      { data: [linhaRpc], error: null },
      { data: [], error: null },
    ]);
    const repo = criarRepositorio(client);

    const pagina = await repo.listar({
      categoria: "perda-auditiva",
      q: "audição",
      offset: 7,
      limit: 6,
    });
    expect(consultas[0]!.alvo).toBe("rpc:list_published_posts");
    expect(consultas[0]!.args("rpc")).toEqual([
      [{ p_category: "perda-auditiva", p_query: "audição", p_offset: 7, p_limit: 6 }],
    ]);
    expect(consultas[0]!.args("abortSignal")).toHaveLength(1);
    expect(pagina).toEqual({
      linhas: [
        {
          id: "p1",
          slug: "5-sinais",
          title: "5 sinais de que você não está ouvindo bem",
          cover_title: null,
          excerpt: "Quase ninguém percebe.",
          category_id: "c1",
          category_name: "Perda auditiva",
          category_slug: "perda-auditiva",
          reading_minutes: 5,
          published_at: "2026-11-28T12:00:00+00:00",
          cover_path: "capas/5-sinais.webp",
          cover_alt: "Audiograma ilustrativo",
        },
      ],
      total: 9,
    });

    // Sem categoria e sem busca, a função recebe texto vazio; página vazia tem total 0.
    const vazia = await repo.listar({ categoria: null, q: null, offset: 0, limit: 7 });
    expect(consultas[1]!.args("rpc")).toEqual([
      [{ p_category: "", p_query: "", p_offset: 0, p_limit: 7 }],
    ]);
    expect(vazia).toEqual({ linhas: [], total: 0 });
  });

  it("reads the categories in sort order", async () => {
    const { client, consultas } = clienteFalso([
      {
        data: [
          { id: "c1", name: "Perda auditiva", slug: "perda-auditiva" },
          { id: "c2", name: "Aparelhos auditivos", slug: "aparelhos-auditivos" },
        ],
        error: null,
      },
    ]);
    const categorias = await criarRepositorio(client).categorias();
    expect(consultas[0]!.alvo).toBe("categories");
    expect(consultas[0]!.args("order")).toEqual([["sort_order", { ascending: true }]]);
    expect(categorias).toEqual([
      { id: "c1", nome: "Perda auditiva", slug: "perda-auditiva" },
      { id: "c2", nome: "Aparelhos auditivos", slug: "aparelhos-auditivos" },
    ]);
  });

  it("maps the cover and the linked models of a post", async () => {
    const { client, consultas } = clienteFalso([
      {
        data: {
          ...linhaPost,
          content_html: "<p>Texto.</p>",
          author_name: "Luciana Delmondes",
          sources: ["[Referências]"],
          seo_title: null,
          seo_description: "Descrição.",
          updated_at: "2026-11-15T12:00:00+00:00",
          cover: { storage_path: "capas/zumbido.webp", alt: "Ouvido em destaque" },
          post_models: [
            { model: { slug: "beltone-serene", name: "Beltone Serene", is_active: true } },
            { model: { slug: "beltone-antigo", name: "Beltone Antigo", is_active: false } },
            { model: null },
          ],
        },
        error: null,
      },
      { data: null, error: null },
    ]);
    const repo = criarRepositorio(client);

    const post = await repo.porSlug("zumbido");
    expect(consultas[0]!.alvo).toBe("posts");
    expect(consultas[0]!.args("eq")).toEqual([["slug", "zumbido"]]);
    expect(post).toEqual({
      id: "p2",
      slug: "zumbido",
      title: "Zumbido no ouvido: quando investigar",
      cover_title: "Zumbido",
      excerpt: "Situações em que vale procurar uma avaliação.",
      category_id: "c4",
      category_name: "Zumbido",
      category_slug: "zumbido",
      reading_minutes: null,
      status: "published",
      published_at: "2026-11-14T12:00:00+00:00",
      cover_path: "capas/zumbido.webp",
      cover_alt: "Ouvido em destaque",
      content_html: "<p>Texto.</p>",
      author_name: "Luciana Delmondes",
      sources: ["[Referências]"],
      seo_title: null,
      seo_description: "Descrição.",
      updated_at: "2026-11-15T12:00:00+00:00",
      // O modelo inativo segue com a marca para o filtro no código; ligação sem modelo sai.
      modelos: [
        { slug: "beltone-serene", nome: "Beltone Serene", ativo: true },
        { slug: "beltone-antigo", nome: "Beltone Antigo", ativo: false },
      ],
    });

    expect(await repo.porSlug("nao-existe")).toBeNull();
  });

  it("reads related candidates of the same category and the newest without the post", async () => {
    const outro = { ...linhaPost, id: "p3", slug: "outro", category: null, category_id: null };
    const { client, consultas } = clienteFalso([
      { data: [linhaPost], error: null },
      { data: [outro], error: null },
      { data: [outro], error: null },
    ]);
    const repo = criarRepositorio(client);

    const candidatos = await repo.candidatosRelacionados({ id: "p1", category_id: "c4" });
    expect(consultas[0]!.args("eq")).toEqual([["category_id", "c4"]]);
    expect(consultas[0]!.args("neq")).toEqual([["id", "p1"]]);
    expect(consultas[0]!.args("limit")).toEqual([[3]]);
    expect(consultas[1]!.args("eq")).toEqual([]);
    expect(consultas[1]!.args("neq")).toEqual([["id", "p1"]]);
    expect(consultas[1]!.args("limit")).toEqual([[4]]);
    expect(candidatos.map((c) => [c.slug, c.category_slug])).toEqual([
      ["zumbido", "zumbido"],
      ["outro", null],
    ]);

    // Sem categoria, só os mais recentes.
    const semCategoria = await repo.candidatosRelacionados({ id: "p1", category_id: null });
    expect(consultas).toHaveLength(3);
    expect(consultas[2]!.args("eq")).toEqual([]);
    expect(semCategoria.map((c) => c.slug)).toEqual(["outro"]);
  });

  it("propagates a database error", async () => {
    const erro = { message: "banco fora" };
    const falha = () => criarRepositorio(clienteFalso([{ data: null, error: erro }]).client);
    await expect(falha().listar({ categoria: null, q: null, offset: 0, limit: 7 })).rejects.toBe(
      erro,
    );
    await expect(falha().categorias()).rejects.toBe(erro);
    await expect(falha().porSlug("zumbido")).rejects.toBe(erro);
    await expect(falha().candidatosRelacionados({ id: "p1", category_id: null })).rejects.toBe(
      erro,
    );
  });

  it("builds the public address of a cover in the media bucket", () => {
    expect(urlDaCapa("capas/5 sinais.webp", "http://127.0.0.1:54321")).toBe(
      "http://127.0.0.1:54321/storage/v1/object/public/media/capas/5%20sinais.webp",
    );
  });
});
