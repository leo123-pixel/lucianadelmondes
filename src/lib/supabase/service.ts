import "server-only";
import { createClient } from "@supabase/supabase-js";
import { getServerEnv } from "@/env";
import type { Database } from "./types";

/**
 * Cliente com a chave service role: ignora RLS. Só para rotas e ações de servidor
 * que precisam passar por cima das políticas (cron, rate limit, tarefas internas).
 */
export function createServiceClient() {
  const env = getServerEnv();
  return createClient<Database>(env.NEXT_PUBLIC_SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
