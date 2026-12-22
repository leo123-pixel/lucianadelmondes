export const VITRINE = "/admin/vitrine";

/** O resultado de uma ação sobre o modelo, mostrado no topo da edição. */
export const AVISOS_DO_MODELO: Record<string, { texto: string; erro?: boolean }> = {
  criado: { texto: "Modelo salvo. Agora envie as fotos." },
  salvo: { texto: "Modelo salvo." },
};

/** A página de edição de um modelo, com os parâmetros da URL que não estão vazios. */
export function enderecoDaEdicao(id: string, params: Record<string, string | undefined> = {}) {
  const busca = new URLSearchParams(
    Object.entries(params).filter((par): par is [string, string] => Boolean(par[1])),
  ).toString();
  return `${VITRINE}/${id}${busca && `?${busca}`}`;
}
