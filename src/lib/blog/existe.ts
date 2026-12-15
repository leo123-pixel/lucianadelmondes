import { estaPublicado, listarBlog } from "./listar";
import { lerParametros } from "./params";
import { criarRepositorio, type BlogRepository } from "./repository";

/**
 * A página pedida da listagem, ou o artigo, existe? Roda no `proxy.ts`, antes de a página começar a
 * responder: só ali o 404 sai com o status 404 (BP-02, AC 11; BP-04, AC 2), como na página
 * do modelo.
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

/** Fora de minúsculas, números e hífens, nenhum slug de `posts`: nem consulta o banco. */
const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

/** O artigo existe se está publicado e com a hora chegada; rascunho e agendado, não. */
export async function statusDoArtigo(
  slug: string,
  repo?: BlogRepository,
  now: Date = new Date(),
): Promise<StatusDoBlog> {
  if (!SLUG.test(slug)) return "inexistente";
  try {
    const post = await (repo ?? criarRepositorio()).porSlug(slug);
    return post && estaPublicado(post, now) ? "existe" : "inexistente";
  } catch (error) {
    console.warn("proxy: não deu para conferir o artigo", error);
    return "desconhecido";
  }
}
