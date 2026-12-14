/**
 * O slug é de um modelo ativo? Roda no `proxy.ts`, antes de a página começar a responder:
 * só ali o 404 sai com o status 404 (AP-03, AC 2). Com o banco fora do ar a resposta é
 * "desconhecido" e a página segue, mostrando o estado de indisponível.
 */
export type ModelSlugStatus = "ativo" | "inexistente" | "desconhecido";

export type SlugLookup = (slug: string) => Promise<boolean>;

/** Fora de minúsculas, números e hífens, nenhum slug do catálogo: nem consulta o banco. */
const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export async function modelSlugStatus(slug: string, lookup: SlugLookup): Promise<ModelSlugStatus> {
  if (!SLUG.test(slug)) return "inexistente";
  try {
    return (await lookup(slug)) ? "ativo" : "inexistente";
  } catch (error) {
    console.warn("proxy: não deu para conferir o modelo", error);
    return "desconhecido";
  }
}

/** Consulta pela chave pública: a RLS só entrega modelos ativos. */
export function restSlugLookup(url: string, key: string): SlugLookup {
  return async (slug) => {
    const endpoint = new URL("/rest/v1/hearing_aid_models", url);
    endpoint.searchParams.set("select", "slug");
    endpoint.searchParams.set("slug", `eq.${slug}`);
    endpoint.searchParams.set("is_active", "eq.true");
    endpoint.searchParams.set("limit", "1");
    const res = await fetch(endpoint, {
      headers: { apikey: key, authorization: `Bearer ${key}` },
      signal: AbortSignal.timeout(3000),
      cache: "no-store",
    });
    if (!res.ok) throw new Error(`catálogo respondeu ${res.status}`);
    const rows = (await res.json()) as unknown[];
    return rows.length > 0;
  };
}
