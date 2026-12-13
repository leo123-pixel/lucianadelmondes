import { createClient } from "@supabase/supabase-js";
import { getPublicEnv } from "@/env";
import type { Database } from "@/lib/supabase/types";

type ModelTable = Database["public"]["Tables"]["hearing_aid_models"]["Row"];
type MediaTable = Database["public"]["Tables"]["hearing_aid_media"]["Row"];

/** Linha do banco com as fotos. A tabela não tem preço (AD-002). */
export type ModelRow = Pick<
  ModelTable,
  | "id"
  | "slug"
  | "name"
  | "label"
  | "summary"
  | "description"
  | "indicated_for"
  | "technology_level"
  | "hearing_loss_degrees"
  | "styles"
  | "features"
  | "colors"
  | "rechargeable"
  | "connectivity"
  | "is_discreet"
  | "is_active"
  | "is_featured"
  | "sort_order"
  | "seo_title"
  | "seo_description"
> & {
  hearing_aid_media: Pick<MediaTable, "storage_path" | "alt" | "sort_order">[] | null;
};

export type ModelPhoto = { src: string; alt: string };

/** Modelo como as telas da vitrine o usam. */
export type CatalogModel = {
  id: string;
  slug: string;
  name: string;
  label: string | null;
  summary: string;
  description: string | null;
  indicatedFor: string | null;
  technologyLevel: string | null;
  hearingLossDegrees: string[];
  styles: string[];
  features: string[];
  colors: string[];
  rechargeable: boolean;
  connectivity: string[];
  isDiscreet: boolean;
  isFeatured: boolean;
  sortOrder: number;
  seoTitle: string | null;
  seoDescription: string | null;
  photos: ModelPhoto[];
};

export type ModelsFetcher = () => Promise<ModelRow[]>;

/** O banco não respondeu: a página mostra o estado de erro, nunca uma lista inventada. */
export class CatalogUnavailable extends Error {
  constructor(cause?: unknown) {
    super("catálogo indisponível", { cause });
    this.name = "CatalogUnavailable";
  }
}

const MODEL_COLUMNS =
  "id, slug, name, label, summary, description, indicated_for, technology_level, " +
  "hearing_loss_degrees, styles, features, colors, rechargeable, connectivity, is_discreet, " +
  "is_active, is_featured, sort_order, seo_title, seo_description, " +
  "hearing_aid_media (storage_path, alt, sort_order)";

/** Leitura pela chave pública: a RLS só entrega modelos ativos e as fotos deles. */
/** Quem chama na página faz `await connection()` antes: a leitura é da requisição. */
const fetchFromDatabase: ModelsFetcher = async () => {
  const env = getPublicEnv();
  const supabase = createClient<Database>(
    env.NEXT_PUBLIC_SUPABASE_URL,
    env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
    { auth: { persistSession: false, autoRefreshToken: false } },
  );
  const { data, error } = await supabase
    .from("hearing_aid_models")
    .select(MODEL_COLUMNS)
    .eq("is_active", true)
    .abortSignal(AbortSignal.timeout(3000));
  if (error) throw error;
  return (data ?? []) as unknown as ModelRow[];
};

/** Caminho relativo a `public/` vira endereço do site; URL completa fica como está. */
function photoSrc(path: string): string {
  if (/^https?:\/\//.test(path)) return path;
  return `/${path.replace(/^\/+/, "")}`;
}

function toModel(row: ModelRow): CatalogModel {
  const photos = [...(row.hearing_aid_media ?? [])]
    .sort((a, b) => a.sort_order - b.sort_order)
    .map((m) => ({ src: photoSrc(m.storage_path), alt: m.alt }));
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    label: row.label,
    summary: row.summary,
    description: row.description,
    indicatedFor: row.indicated_for,
    technologyLevel: row.technology_level,
    hearingLossDegrees: row.hearing_loss_degrees,
    styles: row.styles,
    features: row.features,
    colors: row.colors,
    rechargeable: row.rechargeable,
    connectivity: row.connectivity,
    isDiscreet: row.is_discreet,
    isFeatured: row.is_featured,
    sortOrder: row.sort_order,
    seoTitle: row.seo_title,
    seoDescription: row.seo_description,
    photos,
  };
}

const byOrderThenName = (a: CatalogModel, b: CatalogModel) =>
  a.sortOrder - b.sortOrder || a.name.localeCompare(b.name, "pt-BR");

/**
 * Os modelos ativos, por `sort_order` e depois por nome (AP-01, AC 6). A consulta já
 * filtra; o código filtra e ordena de novo para a regra valer onde os testes chegam.
 */
export async function listActiveModels(
  fetcher: ModelsFetcher = fetchFromDatabase,
): Promise<CatalogModel[]> {
  let rows: ModelRow[];
  try {
    rows = await fetcher();
  } catch (error) {
    throw new CatalogUnavailable(error);
  }
  return rows
    .filter((row) => row.is_active)
    .map(toModel)
    .sort(byOrderThenName);
}

/** O modelo ativo do endereço, ou `null` (a página responde 404). */
export async function getActiveModel(
  slug: string,
  fetcher: ModelsFetcher = fetchFromDatabase,
): Promise<CatalogModel | null> {
  const models = await listActiveModels(fetcher);
  return models.find((m) => m.slug === slug) ?? null;
}
