import "server-only";
import type { createClient } from "@/lib/supabase/server";

/** O que as leituras e as ações do painel dividem. */
export type ClienteDoPainel = Awaited<ReturnType<typeof createClient>>;

const TEMPO_DO_BANCO = 3000;
export const prazoDoBanco = () => AbortSignal.timeout(TEMPO_DO_BANCO);

const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;
export const ehUuid = (valor: string) => UUID.test(valor);

export const POR_PAGINA = 50;
/** Página pedida além da última. */
export const FORA_DO_ALCANCE = "PGRST103";
export const ultimaPagina = (total: number) => Math.max(1, Math.ceil(total / POR_PAGINA));
