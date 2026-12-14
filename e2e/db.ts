import { createClient } from "@supabase/supabase-js";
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
