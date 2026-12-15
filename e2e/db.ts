import { createClient } from "@supabase/supabase-js";
import { createBookingToken } from "../src/lib/booking/tokens";
import type { Database } from "../src/lib/supabase/types";

/**
 * Acesso ao banco local nos testes e2e, com a chave de serviço do `.env.local`: limpa o
 * limite de envios, troca `is_active` de um modelo e lê os leads que um teste criou.
 */
export function env(name: string): string {
  if (!process.env[name]) process.loadEnvFile(".env.local");
  const value = process.env[name];
  if (!value) throw new Error(`${name} ausente em .env.local`);
  return value;
}

export function serviceClient() {
  return createClient<Database>(env("NEXT_PUBLIC_SUPABASE_URL"), env("SUPABASE_SERVICE_ROLE_KEY"), {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

/** Zera o limite de envios de uma chave (`lead:<ip>`), ou de todas. */
export async function clearRateLimits(key?: string) {
  const db = serviceClient();
  const query = db.from("rate_limits").delete();
  const { error } = await (key ? query.eq("key", key) : query.neq("key", ""));
  if (error) throw error;
}

export async function setModelActive(slug: string, active: boolean) {
  const { error } = await serviceClient()
    .from("hearing_aid_models")
    .update({ is_active: active })
    .eq("slug", slug);
  if (error) throw error;
}

export async function leadsByWhatsapp(whatsapp: string) {
  const { data, error } = await serviceClient().from("leads").select("*").eq("whatsapp", whatsapp);
  if (error) throw error;
  return data;
}

export async function deleteLeads(whatsapps: string[]) {
  const { error } = await serviceClient().from("leads").delete().in("whatsapp", whatsapps);
  if (error) throw error;
}

export async function modelBySlug(slug: string) {
  const { data, error } = await serviceClient()
    .from("hearing_aid_models")
    .select("id, slug, name, is_active")
    .eq("slug", slug)
    .single();
  if (error) throw error;
  return data;
}

/** Um IP de teste só deste teste: o limite de envios de um não pesa no outro. */
export function testIp() {
  const n = () => Math.floor(Math.random() * 250) + 1;
  return `10.${n()}.${n()}.${n()}`;
}

/** Um WhatsApp válido (DDD 67) que nenhum outro teste usa. */
export function testWhatsapp() {
  return `6799${String(Math.floor(Math.random() * 1e7)).padStart(7, "0")}`;
}

/**
 * Agenda pelo `book_appointment`, como o site, num dos instantes dados (o primeiro livre,
 * em ordem sorteada), e devolve os dois links assinados com o segredo do `.env.local`.
 */
export async function bookWithLinks(opts: {
  typeSlug: string;
  modality: "presencial" | "teleconsulta";
  instantes: string[];
  whatsapp: string;
  name?: string;
  email?: string;
}) {
  const db = serviceClient();
  const { data: tipo, error: erroTipo } = await db
    .from("appointment_types")
    .select("id")
    .eq("slug", opts.typeSlug)
    .single();
  if (erroTipo) throw erroTipo;
  const secret = env("BOOKING_TOKEN_SECRET");
  const sorteados = [...opts.instantes].sort(() => Math.random() - 0.5);
  for (const startsAt of sorteados) {
    const reschedule = createBookingToken(secret);
    const cancel = createBookingToken(secret);
    const { data, error } = await db.rpc("book_appointment", {
      p_type_id: tipo.id,
      p_modality: opts.modality,
      p_starts_at: startsAt,
      p_name: opts.name ?? "Paciente Link",
      p_whatsapp: opts.whatsapp,
      p_email: opts.email ?? "link@teste.local",
      p_consent_at: new Date().toISOString(),
      p_consent_version: "e2e",
      p_interest_model_id: null as unknown as string,
      p_source: "agendar",
      p_utm: {},
      p_reschedule_hash: reschedule.hash,
      p_cancel_hash: cancel.hash,
    });
    if (error) throw error;
    const resposta = data as { status: string; appointment_id?: string };
    if (resposta.status === "ok" && resposta.appointment_id) {
      return {
        appointmentId: resposta.appointment_id,
        startsAt,
        rescheduleToken: reschedule.token,
        cancelToken: cancel.token,
      };
    }
  }
  throw new Error("nenhum dos instantes estava livre");
}

/** Artigo de teste do blog: prefixo `e2e-` no slug; categoria pelo slug. */
export type PostDeTeste = {
  slug: string;
  title: string;
  excerpt?: string | null;
  cover_title?: string | null;
  content_html?: string;
  categoria?: string | null;
  status: "draft" | "scheduled" | "published";
  published_at: string | null;
  reading_minutes?: number | null;
  sources?: unknown[];
  seo_title?: string | null;
  seo_description?: string | null;
};

/** Insere artigos de teste e devolve os ids, na ordem dada. */
export async function insertTestPosts(posts: PostDeTeste[]): Promise<string[]> {
  if (posts.some((p) => !p.slug.startsWith("e2e-"))) throw new Error("slug sem prefixo e2e-");
  const db = serviceClient();
  const slugs = [...new Set(posts.flatMap((p) => (p.categoria ? [p.categoria] : [])))];
  const { data: categorias, error: erroCategorias } = await db
    .from("categories")
    .select("id, slug")
    .in("slug", slugs);
  if (erroCategorias) throw erroCategorias;
  const idDa = (slug: string) => {
    const id = categorias.find((c) => c.slug === slug)?.id;
    if (!id) throw new Error(`categoria ${slug} não existe`);
    return id;
  };
  const { data, error } = await db
    .from("posts")
    .insert(
      posts.map((p) => ({
        slug: p.slug,
        title: p.title,
        excerpt: p.excerpt ?? null,
        cover_title: p.cover_title ?? null,
        content_html: p.content_html ?? "<p>[Texto do artigo.]</p>",
        category_id: p.categoria ? idDa(p.categoria) : null,
        status: p.status,
        published_at: p.published_at,
        reading_minutes: p.reading_minutes ?? null,
        sources: (p.sources ?? []) as never,
        seo_title: p.seo_title ?? null,
        seo_description: p.seo_description ?? null,
      })),
    )
    .select("id, slug");
  if (error) throw error;
  return posts.map((p) => data.find((d) => d.slug === p.slug)!.id);
}

/** Apaga os artigos de teste cujo slug começa com `prefixo` (as ligações com modelos vão junto). */
export async function deleteTestPosts(prefixo: string) {
  if (!prefixo.startsWith("e2e-")) throw new Error("prefixo sem e2e-");
  const db = serviceClient();
  const { data, error } = await db.from("posts").select("id").like("slug", `${prefixo}%`);
  if (error) throw error;
  const ids = data.map((p) => p.id);
  if (ids.length === 0) return;
  const { error: erroModelos } = await db.from("post_models").delete().in("post_id", ids);
  if (erroModelos) throw erroModelos;
  const { error: erroPosts } = await db.from("posts").delete().in("id", ids);
  if (erroPosts) throw erroPosts;
}

/** Liga um artigo a modelos (`post_models`). */
export async function linkPostModels(postId: string, modelIds: string[]) {
  const { error } = await serviceClient()
    .from("post_models")
    .insert(modelIds.map((model_id) => ({ post_id: postId, model_id })));
  if (error) throw error;
}

/** Os publicados com a hora chegada, como o visitante os vê: do mais novo ao mais antigo. */
export async function publishedPosts(opts: { offset?: number; limit: number }) {
  const offset = opts.offset ?? 0;
  const { data, error } = await serviceClient()
    .from("posts")
    .select("slug, title, excerpt, cover_title, reading_minutes, category:categories(name, slug)")
    .eq("status", "published")
    .lte("published_at", new Date().toISOString())
    .order("published_at", { ascending: false })
    .range(offset, offset + opts.limit - 1);
  if (error) throw error;
  return data as unknown as {
    slug: string;
    title: string;
    excerpt: string | null;
    cover_title: string | null;
    reading_minutes: number | null;
    category: { name: string; slug: string } | null;
  }[];
}
