import { createClient } from "@supabase/supabase-js";
import { SITE, type PublicSettings } from "@/content/site";
import { getPublicEnv } from "@/env";

/** Lê a linha pública de settings. Lança ou devolve null quando não há dado. */
export type SettingsFetcher = () => Promise<Partial<PublicSettings> | null>;

/**
 * Lê a view `public_settings` com a chave publicável. A view nasce em E4; até lá, e em
 * qualquer falha do banco, a leitura cai em content/site.ts.
 */
const fetchFromDatabase: SettingsFetcher = async () => {
  const env = getPublicEnv();
  const supabase = createClient(
    env.NEXT_PUBLIC_SUPABASE_URL,
    env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
    {
      auth: { persistSession: false, autoRefreshToken: false },
    },
  );
  const { data, error } = await supabase
    .from("public_settings")
    .select("*")
    .abortSignal(AbortSignal.timeout(3000))
    .maybeSingle();
  if (error) throw error;
  return data as Partial<PublicSettings> | null;
};

/**
 * Dados públicos da clínica para Header, Footer, WhatsApp e páginas.
 * Nunca falha: sem banco, devolve os dados de content/site.ts.
 */
export async function getPublicSettings(
  fetcher: SettingsFetcher = fetchFromDatabase,
): Promise<PublicSettings> {
  try {
    const row = await fetcher();
    if (!row) return SITE;
    const defined = Object.fromEntries(
      Object.entries(row).filter(([key, value]) => key in SITE && value !== undefined),
    ) as Partial<PublicSettings>;
    return { ...SITE, ...defined };
  } catch (error) {
    console.warn("settings: usando content/site.ts porque o banco falhou", error);
    return SITE;
  }
}
