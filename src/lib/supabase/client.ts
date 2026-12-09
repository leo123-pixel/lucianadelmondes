import { createBrowserClient } from "@supabase/ssr";
import { getPublicEnv } from "@/env";
import type { Database } from "./types";

/** Cliente Supabase para Client Components. Só usa as variáveis públicas. */
export function createClient() {
  const env = getPublicEnv();
  return createBrowserClient<Database>(
    env.NEXT_PUBLIC_SUPABASE_URL,
    env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
  );
}
