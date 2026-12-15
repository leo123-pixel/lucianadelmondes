import { listarBlog } from "./listar";
import { lerParametros } from "./params";
import type { BlogRepository } from "./repository";

/**
 * A página pedida da listagem existe? Roda no `proxy.ts`, antes de a página começar a
 * responder: só ali o 404 sai com o status 404 (BP-02, AC 11), como na página do modelo.
 * A página 1 sempre existe; com o banco fora a resposta é "desconhecido" e a página segue,
 * mostrando o estado de indisponível.
 */
export type StatusDoBlog = "existe" | "inexistente" | "desconhecido";

/** Os parâmetros do endereço como o `searchParams` da página: repetidos viram lista. */
export function parametrosDe(search: URLSearchParams): Record<string, string | string[]> {
  const sp: Record<string, string | string[]> = {};
  for (const chave of new Set(search.keys())) {
    const valores = search.getAll(chave);
    sp[chave] = valores.length > 1 ? valores : (valores[0] ?? "");
  }
  return sp;
}

export async function statusDaListagem(
  search: URLSearchParams,
  repo?: BlogRepository,
  now: Date = new Date(),
): Promise<StatusDoBlog> {
  const params = lerParametros(parametrosDe(search));
  if (params.pagina === 1) return "existe";
  const listagem = await listarBlog(params, repo, now);
  if (listagem.estado === "fora") return "inexistente";
  return listagem.estado === "ok" ? "existe" : "desconhecido";
}
