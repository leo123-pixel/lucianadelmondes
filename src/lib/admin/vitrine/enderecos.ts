export const VITRINE = "/admin/vitrine";

/** A página de edição de um modelo, com os parâmetros da URL que não estão vazios. */
export function enderecoDaEdicao(id: string, params: Record<string, string | undefined> = {}) {
  const busca = new URLSearchParams(
    Object.entries(params).filter((par): par is [string, string] => Boolean(par[1])),
  ).toString();
  return `${VITRINE}/${id}${busca && `?${busca}`}`;
}
