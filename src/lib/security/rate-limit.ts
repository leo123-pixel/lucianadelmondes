/** Chamada a `hit_rate_limit(p_key, p_window_seconds, p_max_hits)`: `true` quando passou do limite. */
export type RateLimitRpc = (args: {
  p_key: string;
  p_window_seconds: number;
  p_max_hits: number;
}) => Promise<boolean>;

export type RateLimitOptions = { windowSeconds: number; max: number };

/** Só o servidor chama: o cliente service role carrega `server-only` quando é usado. */
const callDatabase: RateLimitRpc = async (args) => {
  const { createServiceClient } = await import("@/lib/supabase/service");
  const { data, error } = await createServiceClient()
    .rpc("hit_rate_limit", args)
    .abortSignal(AbortSignal.timeout(3000));
  if (error) throw error;
  return data === true;
};

/**
 * Conta um envio para `key` na janela fixa e diz se ainda está dentro do limite.
 * Se o banco falhar, não bloqueia ninguém e registra um aviso: o visitante não paga
 * pela falha, e o insert que vem depois falha do mesmo jeito se o banco estiver fora.
 */
export async function checkRateLimit(
  key: string,
  { windowSeconds, max }: RateLimitOptions,
  rpc: RateLimitRpc = callDatabase,
): Promise<{ allowed: boolean }> {
  try {
    const blocked = await rpc({ p_key: key, p_window_seconds: windowSeconds, p_max_hits: max });
    return { allowed: !blocked };
  } catch (error) {
    console.warn("rate limit: banco indisponível, envio liberado", error);
    return { allowed: true };
  }
}

/** IP do visitante: o primeiro de `x-forwarded-for`, senão `x-real-ip`, senão "desconhecido". */
export function clientIp(headers: Pick<Headers, "get">): string {
  const forwarded = headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  if (forwarded) return forwarded;
  const real = headers.get("x-real-ip")?.trim();
  if (real) return real;
  return "desconhecido";
}
