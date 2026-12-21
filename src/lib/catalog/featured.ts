import { createClient } from "@supabase/supabase-js";
import type { CardModeloProps } from "@/components/site/card-modelo";
import { MODELOS_PLACEHOLDER } from "@/content/modelos-placeholder";
import { getPublicEnv } from "@/env";

/** Linha de `hearing_aid_models` que a Home usa. A tabela não tem preço (AD-002). */
export type FeaturedModelRow = {
  slug: string;
  name: string;
  label: string | null;
  summary: string;
  is_active: boolean;
  is_featured: boolean;
  /** Fotos do modelo; o cartão usa a primeira pela ordem (AD-028). */
  hearing_aid_media?: { storage_path: string; alt: string; sort_order: number }[] | null;
};

export type FeaturedModelsFetcher = () => Promise<FeaturedModelRow[]>;

const MAX_FEATURED = 3;

/** Lê os modelos ativos e em destaque. A tabela nasce no E4; até lá a consulta falha. */
/** Quem chama na página faz `await connection()` antes: a leitura é da requisição. */
const fetchFromDatabase: FeaturedModelsFetcher = async () => {
  const env = getPublicEnv();
  const supabase = createClient(
    env.NEXT_PUBLIC_SUPABASE_URL,
    env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
    { auth: { persistSession: false, autoRefreshToken: false } },
  );
  const { data, error } = await supabase
    .from("hearing_aid_models")
    .select(
      "slug, name, label, summary, is_active, is_featured, hearing_aid_media (storage_path, alt, sort_order)",
    )
    .eq("is_active", true)
    .eq("is_featured", true)
    .order("sort_order")
    .limit(MAX_FEATURED)
    .abortSignal(AbortSignal.timeout(3000));
  if (error) throw error;
  return (data ?? []) as FeaturedModelRow[];
};

/** Primeira foto pela ordem. Caminho relativo a `public/` vira endereço do site. */
function primeiraFoto(row: FeaturedModelRow): { src: string; alt: string } | undefined {
  const [foto] = [...(row.hearing_aid_media ?? [])].sort((a, b) => a.sort_order - b.sort_order);
  if (!foto) return undefined;
  const src = /^https?:\/\//.test(foto.storage_path)
    ? foto.storage_path
    : `/${foto.storage_path.replace(/^\/+/, "")}`;
  return { src, alt: foto.alt };
}

/**
 * Até 3 modelos em destaque para a Home. Sem banco ou sem destaque, os 3 placeholders
 * da captura (AD-024): nunca falha e nunca inventa modelo.
 */
export async function getFeaturedModels(
  fetcher: FeaturedModelsFetcher = fetchFromDatabase,
): Promise<CardModeloProps[]> {
  try {
    // A consulta já filtra; o código filtra de novo para a regra valer onde os testes chegam.
    const rows = (await fetcher()).filter((row) => row.is_active && row.is_featured);
    if (rows.length === 0) return MODELOS_PLACEHOLDER;
    return rows.slice(0, MAX_FEATURED).map((row) => {
      const foto = primeiraFoto(row);
      return {
        slug: row.slug,
        nome: row.name,
        ...(row.label ? { rotulo: row.label } : {}),
        resumo: row.summary,
        ...(foto ? { foto } : {}),
      };
    });
  } catch (error) {
    console.warn("catálogo: usando os modelos de exemplo porque o banco falhou", error);
    return MODELOS_PLACEHOLDER;
  }
}
