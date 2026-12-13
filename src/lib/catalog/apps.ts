import { createClient } from "@supabase/supabase-js";
import { getPublicEnv } from "@/env";
import type { Database } from "@/lib/supabase/types";
import { CatalogUnavailable } from "./models";

type AppTable = Database["public"]["Tables"]["apps_accessories"]["Row"];
type ModelTable = Database["public"]["Tables"]["hearing_aid_models"]["Row"];

type LinkedModel = Pick<ModelTable, "slug" | "name" | "is_active" | "sort_order">;

/** Linha do banco: o item com os modelos ligados por `model_apps`. */
export type AppRow = Pick<
  AppTable,
  | "id"
  | "kind"
  | "name"
  | "slug"
  | "description"
  | "image_path"
  | "image_alt"
  | "is_active"
  | "sort_order"
> & {
  model_apps: { hearing_aid_models: LinkedModel | null }[] | null;
};

export type AppWithModels = {
  id: string;
  kind: "app" | "accessory";
  name: string;
  slug: string;
  description: string;
  image: { src: string; alt: string } | null;
  models: { slug: string; name: string }[];
};

export type AppsFetcher = () => Promise<AppRow[]>;

const APP_COLUMNS =
  "id, kind, name, slug, description, image_path, image_alt, is_active, sort_order, " +
  "model_apps (hearing_aid_models (slug, name, is_active, sort_order))";

/** Leitura pela chave pública: a RLS só entrega itens ativos e ligações entre ativos. */
const fetchFromDatabase: AppsFetcher = async () => {
  const env = getPublicEnv();
  const supabase = createClient<Database>(
    env.NEXT_PUBLIC_SUPABASE_URL,
    env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
    { auth: { persistSession: false, autoRefreshToken: false } },
  );
  const { data, error } = await supabase
    .from("apps_accessories")
    .select(APP_COLUMNS)
    .eq("is_active", true)
    .abortSignal(AbortSignal.timeout(3000));
  if (error) throw error;
  return (data ?? []) as unknown as AppRow[];
};

function imageOf(row: AppRow): AppWithModels["image"] {
  if (!row.image_path || !row.image_alt) return null;
  const src = /^https?:\/\//.test(row.image_path)
    ? row.image_path
    : `/${row.image_path.replace(/^\/+/, "")}`;
  return { src, alt: row.image_alt };
}

/**
 * Os apps e acessórios ativos em `sort_order`, cada um com os modelos ativos compatíveis
 * na ordem do catálogo (AP-05, AC 2). O código filtra de novo o que a consulta já filtra.
 */
export async function listActiveAppsWithModels(
  fetcher: AppsFetcher = fetchFromDatabase,
): Promise<AppWithModels[]> {
  let rows: AppRow[];
  try {
    rows = await fetcher();
  } catch (error) {
    throw new CatalogUnavailable(error);
  }
  return rows
    .filter((row) => row.is_active)
    .sort((a, b) => a.sort_order - b.sort_order || a.name.localeCompare(b.name, "pt-BR"))
    .map((row) => ({
      id: row.id,
      kind: row.kind === "accessory" ? "accessory" : "app",
      name: row.name,
      slug: row.slug,
      description: row.description,
      image: imageOf(row),
      models: (row.model_apps ?? [])
        .map((link) => link.hearing_aid_models)
        .filter((m): m is LinkedModel => !!m && m.is_active)
        .sort((a, b) => a.sort_order - b.sort_order || a.name.localeCompare(b.name, "pt-BR"))
        .map((m) => ({ slug: m.slug, name: m.name })),
    }));
}
