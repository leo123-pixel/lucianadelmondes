import { verifyBookingToken } from "./tokens";

/**
 * O link do e-mail existe? Roda no `proxy.ts`, antes de a página começar a responder: só
 * ali o 404 sai com o status 404 (BK-06, AC 5). Assinatura errada nem consulta o banco;
 * com o banco fora do ar a resposta é "desconhecido" e a página segue.
 */
/** Cabeçalho que o `proxy.ts` põe no link inválido, para o 404 da raiz mostrar o aviso dele. */
export const LINK_INVALIDO_HEADER = "x-plenitude-link-invalido";

export type LinkTokenStatus = "existe" | "inexistente" | "desconhecido";

export type TokenLookup = (hash: string) => Promise<boolean>;

export async function linkTokenStatus(
  token: string,
  secret: string,
  lookup: TokenLookup,
): Promise<LinkTokenStatus> {
  const hash = verifyBookingToken(token, secret);
  if (!hash) return "inexistente";
  try {
    return (await lookup(hash)) ? "existe" : "inexistente";
  } catch (error) {
    console.warn("proxy: não deu para conferir o link", error);
    return "desconhecido";
  }
}

/** Consulta pela chave de serviço: `booking_tokens` não é legível pelo `anon`. */
export function restTokenLookup(url: string, serviceKey: string): TokenLookup {
  return async (hash) => {
    const endpoint = new URL("/rest/v1/booking_tokens", url);
    endpoint.searchParams.set("select", "id");
    endpoint.searchParams.set("token_hash", `eq.${hash}`);
    endpoint.searchParams.set("limit", "1");
    const res = await fetch(endpoint, {
      headers: { apikey: serviceKey, authorization: `Bearer ${serviceKey}` },
      signal: AbortSignal.timeout(3000),
      cache: "no-store",
    });
    if (!res.ok) throw new Error(`banco respondeu ${res.status}`);
    const rows = (await res.json()) as unknown[];
    return rows.length > 0;
  };
}
