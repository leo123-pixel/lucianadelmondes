import { createClient } from "@supabase/supabase-js";
import { getPublicEnv } from "@/env";

/** Linha de `posts` com o nome da categoria (DATA-MODEL). */
export type PostRow = {
  slug: string;
  title: string;
  excerpt: string;
  status: string;
  published_at: string | null;
  reading_minutes: number | null;
  category: { name: string } | null;
};

export type PostResumo = {
  slug: string;
  titulo: string;
  resumo: string;
  categoria: string | null;
  minutos: number | null;
  publicadoEm: string;
};

export type LatestPostsFetcher = (limit: number) => Promise<PostRow[]>;

/** A tabela nasce no E4; até lá a consulta falha e a seção não aparece. */
/** Quem chama na página faz `await connection()` antes: a leitura é da requisição. */
const fetchFromDatabase: LatestPostsFetcher = async (limit) => {
  const env = getPublicEnv();
  const supabase = createClient(
    env.NEXT_PUBLIC_SUPABASE_URL,
    env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
    { auth: { persistSession: false, autoRefreshToken: false } },
  );
  const { data, error } = await supabase
    .from("posts")
    .select(
      "slug, title, excerpt, status, published_at, reading_minutes, category:categories(name)",
    )
    .eq("status", "published")
    .lte("published_at", new Date().toISOString())
    .order("published_at", { ascending: false })
    .limit(limit)
    .abortSignal(AbortSignal.timeout(3000));
  if (error) throw error;
  return (data ?? []) as unknown as PostRow[];
};

/**
 * Os posts publicados mais recentes. O filtro se repete aqui: rascunho, agendado ou data
 * futura não vão ao ar. Sem banco, lista vazia.
 */
export async function getLatestPosts(
  limit: number,
  fetcher: LatestPostsFetcher = fetchFromDatabase,
  now: Date = new Date(),
): Promise<PostResumo[]> {
  try {
    const rows = await fetcher(limit);
    return rows
      .filter(
        (r): r is PostRow & { published_at: string } =>
          r.status === "published" && r.published_at !== null && new Date(r.published_at) <= now,
      )
      .sort((a, b) => Date.parse(b.published_at) - Date.parse(a.published_at))
      .slice(0, limit)
      .map((r) => ({
        slug: r.slug,
        titulo: r.title,
        resumo: r.excerpt,
        categoria: r.category?.name ?? null,
        minutos: r.reading_minutes,
        publicadoEm: r.published_at,
      }));
  } catch (error) {
    console.warn("blog: seção oculta porque o banco falhou", error);
    return [];
  }
}
