import { findForbiddenTerms } from "@/lib/compliance/forbidden-terms";

/** Um pedaço do texto digitado; `proibido` marca o que aparece destacado. */
export type Trecho = { texto: string; proibido: boolean };

/** O erro de um campo; com `trechos`, a tela mostra o texto com o termo destacado. */
export type ErroDeCampo = { mensagem: string; trechos?: Trecho[] };

export const TERMO_PROIBIDO = "Este termo não pode aparecer no site. Troque para salvar.";

/** Quanto do texto aparece antes e depois do termo. */
const EM_VOLTA = 40;

/** O texto em volta dos termos proibidos, partido para o destaque; `null` sem nenhum. */
export function trechosProibidos(texto: string): Trecho[] | null {
  const achados = findForbiddenTerms(texto);
  if (achados.length === 0) return null;
  const trechos: Trecho[] = [];
  let posicao = Math.max(0, achados[0].index - EM_VOLTA);
  if (posicao > 0) trechos.push({ texto: "…", proibido: false });
  for (const { index, length } of achados) {
    // Dois termos que se cruzam: o segundo só destaca o que falta.
    const inicio = Math.max(index, posicao);
    const fim = index + length;
    if (fim <= posicao) continue;
    if (inicio > posicao) trechos.push({ texto: texto.slice(posicao, inicio), proibido: false });
    trechos.push({ texto: texto.slice(inicio, fim), proibido: true });
    posicao = fim;
  }
  const fim = Math.min(texto.length, posicao + EM_VOLTA);
  if (fim > posicao) trechos.push({ texto: texto.slice(posicao, fim), proibido: false });
  if (fim < texto.length) trechos.push({ texto: "…", proibido: false });
  return trechos;
}

/** O erro de um texto com termo proibido, ou `null`. */
export function erroDeTermo(texto: string): ErroDeCampo | null {
  const trechos = trechosProibidos(texto);
  return trechos && { mensagem: TERMO_PROIBIDO, trechos };
}
