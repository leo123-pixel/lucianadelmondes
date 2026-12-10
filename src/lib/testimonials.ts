import { createClient } from "@supabase/supabase-js";
import { getPublicEnv } from "@/env";

/** Linha de `testimonials` (DATA-MODEL). */
export type TestimonialRow = {
  first_name: string;
  city: string;
  text: string;
  authorization_on_file: boolean;
  is_visible: boolean;
};

/** O que vai ao ar: primeiro nome e cidade, nada mais (AD-011). */
export type Depoimento = { nome: string; cidade: string; texto: string };

export type TestimonialsFetcher = (limit: number) => Promise<TestimonialRow[]>;

/** A tabela nasce no E4; até lá a consulta falha e a seção não aparece. */
/** Quem chama na página faz `await connection()` antes: a leitura é da requisição. */
const fetchFromDatabase: TestimonialsFetcher = async (limit) => {
  const env = getPublicEnv();
  const supabase = createClient(
    env.NEXT_PUBLIC_SUPABASE_URL,
    env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
    { auth: { persistSession: false, autoRefreshToken: false } },
  );
  const { data, error } = await supabase
    .from("testimonials")
    .select("first_name, city, text, authorization_on_file, is_visible")
    .eq("authorization_on_file", true)
    .eq("is_visible", true)
    .order("sort_order")
    .limit(limit)
    .abortSignal(AbortSignal.timeout(3000));
  if (error) throw error;
  return (data ?? []) as TestimonialRow[];
};

/**
 * Depoimentos com autorização registrada (CLAUDE.md). O filtro se repete aqui, além da
 * consulta, para que nenhuma linha sem autorização vá ao ar. Sem banco, lista vazia.
 */
export async function getAuthorizedTestimonials(
  limit: number,
  fetcher: TestimonialsFetcher = fetchFromDatabase,
): Promise<Depoimento[]> {
  try {
    const rows = await fetcher(limit);
    return rows
      .filter((r) => r.authorization_on_file === true && r.is_visible === true)
      .slice(0, limit)
      .map((r) => ({
        nome: r.first_name.trim().split(/\s+/)[0] ?? "",
        cidade: r.city,
        texto: r.text,
      }));
  } catch (error) {
    console.warn("depoimentos: seção oculta porque o banco falhou", error);
    return [];
  }
}
