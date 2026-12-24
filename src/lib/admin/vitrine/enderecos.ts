import { ARQUIVO_RECUSADO } from "./regras-da-foto";

export const VITRINE = "/admin/vitrine";

/** O resultado de uma ação sobre o modelo, mostrado no topo da edição. */
export const AVISOS_DO_MODELO: Record<string, { texto: string; erro?: boolean }> = {
  criado: { texto: "Modelo salvo. Agora envie as fotos." },
  salvo: { texto: "Modelo salvo." },
  visivel: { texto: "O modelo já aparece no site." },
  oculto: { texto: "O modelo não aparece mais no site." },
  "sem-foto": {
    texto: "Envie pelo menos uma foto para mostrar o modelo no site.",
    erro: true,
  },
  falha: { texto: "Não foi possível salvar. Tente de novo.", erro: true },
};

/** A página de edição de um modelo, com os parâmetros da URL que não estão vazios. */
export function enderecoDaEdicao(id: string, params: Record<string, string | undefined> = {}) {
  const busca = new URLSearchParams(
    Object.entries(params).filter((par): par is [string, string] => Boolean(par[1])),
  ).toString();
  return `${VITRINE}/${id}${busca && `?${busca}`}`;
}

/** O resultado de uma ação sobre as fotos, mostrado na parte das fotos. */
export const AVISOS_DAS_FOTOS: Record<string, { texto: string; erro?: boolean }> = {
  enviada: { texto: "Foto enviada." },
  descrita: { texto: "Descrição salva." },
  grande: { texto: ARQUIVO_RECUSADO, erro: true },
  removida: { texto: "Foto removida." },
  unica: {
    texto: "Esta é a única foto do modelo no site. Envie outra foto ou oculte o modelo antes.",
    erro: true,
  },
  falha: { texto: "Não foi possível salvar. Tente de novo.", erro: true },
};

/** A parte das fotos da edição, com o resultado da ação. */
export const enderecoDasFotos = (id: string, params: Record<string, string | undefined> = {}) =>
  `${enderecoDaEdicao(id, params)}#fotos`;
