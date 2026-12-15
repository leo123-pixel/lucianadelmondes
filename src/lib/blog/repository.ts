import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { getPublicEnv } from "@/env";
import type { Database } from "@/lib/supabase/types";

export type BlogClient = SupabaseClient<Database>;

/** Linha da listagem (função list_published_posts) ou de uma leitura de `posts`. */
export type PostLinha = {
  id: string;
  slug: string;
  title: string;
  cover_title: string | null;
  excerpt: string | null;
  category_id: string | null;
  category_name: string | null;
  category_slug: string | null;
  reading_minutes: number | null;
  /** Presente quando a leitura traz, para o filtro de publicado no código. */
  status?: string;
  published_at: string;
  /** Caminho no bucket `media`. */
  cover_path: string | null;
  cover_alt: string | null;
};

/** O post inteiro da página do artigo, com os modelos ligados (ativo ou não). */
export type PostCompleto = Omit<PostLinha, "status" | "published_at"> & {
  status: string;
  published_at: string | null;
  content_html: string | null;
  author_name: string;
  sources: unknown;
  seo_title: string | null;
  seo_description: string | null;
  updated_at: string;
  modelos: { slug: string; nome: string; ativo: boolean }[];
};

export type Categoria = { id: string; nome: string; slug: string };

export type BlogRepository = {
  listar(p: {
    categoria: string | null;
    q: string | null;
    offset: number;
    limit: number;
  }): Promise<{ linhas: PostLinha[]; total: number }>;
  categorias(): Promise<Categoria[]>;
  porSlug(slug: string): Promise<PostCompleto | null>;
  candidatosRelacionados(post: { id: string; category_id: string | null }): Promise<PostLinha[]>;
};

/** Mesmo limite da leitura da Home: banco lento conta como fora. */
const TIMEOUT_MS = 3000;

const COLUNAS_LINHA =
  "id, slug, title, cover_title, excerpt, category_id, reading_minutes, status, published_at, " +
  "category:categories(name, slug), cover:media(storage_path, alt)";

const COLUNAS_POST =
  COLUNAS_LINHA +
  ", content_html, author_name, sources, seo_title, seo_description, updated_at, " +
  "post_models(model:hearing_aid_models(slug, name, is_active))";

type LinhaDb = {
  id: string;
  slug: string;
  title: string;
  cover_title: string | null;
  excerpt: string | null;
  category_id: string | null;
  reading_minutes: number | null;
  status: string;
  published_at: string | null;
  category: { name: string; slug: string } | null;
  cover: { storage_path: string; alt: string } | null;
};

type PostDb = LinhaDb & {
  content_html: string | null;
  author_name: string;
  sources: unknown;
  seo_title: string | null;
  seo_description: string | null;
  updated_at: string;
  post_models: { model: { slug: string; name: string; is_active: boolean } | null }[] | null;
};

type RpcDb = Omit<PostLinha, "status"> & { total: number };

function base(r: LinhaDb) {
  return {
    id: r.id,
    slug: r.slug,
    title: r.title,
    cover_title: r.cover_title,
    excerpt: r.excerpt,
    category_id: r.category_id,
    category_name: r.category?.name ?? null,
    category_slug: r.category?.slug ?? null,
    reading_minutes: r.reading_minutes,
    status: r.status,
    cover_path: r.cover?.storage_path ?? null,
    cover_alt: r.cover?.alt ?? null,
  };
}

/** Linha de `posts`; a data vazia segue vazia e o filtro no código a descarta. */
function linha(r: LinhaDb): PostLinha {
  return { ...base(r), published_at: r.published_at as string };
}

function postCompleto(r: PostDb): PostCompleto {
  return {
    ...base(r),
    published_at: r.published_at,
    content_html: r.content_html,
    author_name: r.author_name,
    sources: r.sources,
    seo_title: r.seo_title,
    seo_description: r.seo_description,
    updated_at: r.updated_at,
    modelos: (r.post_models ?? []).flatMap(({ model }) =>
      model ? [{ slug: model.slug, nome: model.name, ativo: model.is_active }] : [],
    ),
  };
}

/** O cliente anônimo da leitura da Home (`latest.ts`): a RLS do visitante vale. */
function clienteAnonimo(): BlogClient {
  const env = getPublicEnv();
  return createClient<Database>(
    env.NEXT_PUBLIC_SUPABASE_URL,
    env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
    { auth: { persistSession: false, autoRefreshToken: false } },
  );
}

/** Endereço público da capa no bucket `media` (público para leitura, 0010). */
export function urlDaCapa(
  caminho: string,
  supabaseUrl: string = getPublicEnv().NEXT_PUBLIC_SUPABASE_URL,
): string {
  const path = caminho.split("/").map(encodeURIComponent).join("/");
  return `${supabaseUrl.replace(/\/$/, "")}/storage/v1/object/public/media/${path}`;
}

/**
 * Leituras do blog. Quem chama na página faz `await connection()` antes: a leitura é da
 * requisição. Qualquer erro do banco é lançado; quem monta a página decide o estado.
 */
export function criarRepositorio(client: BlogClient = clienteAnonimo()): BlogRepository {
  const sinal = () => AbortSignal.timeout(TIMEOUT_MS);

  async function linhas(consulta: PromiseLike<{ data: unknown; error: unknown }>) {
    const { data, error } = await consulta;
    if (error) throw error;
    return ((data ?? []) as LinhaDb[]).map(linha);
  }

  return {
    async listar({ categoria, q, offset, limit }) {
      const { data, error } = await client
        .rpc("list_published_posts", {
          p_category: categoria ?? "",
          p_query: q ?? "",
          p_offset: offset,
          p_limit: limit,
        })
        .abortSignal(sinal());
      if (error) throw error;
      const rows = (data ?? []) as unknown as RpcDb[];
      return {
        linhas: rows.map((r) => {
          const { total, ...resto } = r;
          void total;
          return resto;
        }),
        total: rows[0]?.total ?? 0,
      };
    },

    async categorias() {
      const { data, error } = await client
        .from("categories")
        .select("id, name, slug")
        .order("sort_order", { ascending: true })
        .abortSignal(sinal());
      if (error) throw error;
      return (data ?? []).map((c) => ({ id: c.id, nome: c.name, slug: c.slug }));
    },

    async porSlug(slug) {
      const { data, error } = await client
        .from("posts")
        .select(COLUNAS_POST)
        .eq("slug", slug)
        .abortSignal(sinal())
        .maybeSingle();
      if (error) throw error;
      return data ? postCompleto(data as unknown as PostDb) : null;
    },

    async candidatosRelacionados({ id, category_id }) {
      const outros = (limite: number, categoria?: string) => {
        const consulta = client.from("posts").select(COLUNAS_LINHA);
        return linhas(
          (categoria ? consulta.eq("category_id", categoria) : consulta)
            .neq("id", id)
            .order("published_at", { ascending: false })
            .limit(limite)
            .abortSignal(sinal()),
        );
      };
      // Até 3 da mesma categoria e 4 mais recentes; a escolha final é do código.
      const [mesma, novos] = await Promise.all([
        category_id ? outros(3, category_id) : Promise.resolve([]),
        outros(4),
      ]);
      return [...mesma, ...novos];
    },
  };
}
