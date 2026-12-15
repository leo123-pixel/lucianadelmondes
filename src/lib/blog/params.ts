/** A busca usa no máximo os 100 primeiros caracteres (BP-03 AC 8). */
export const MAX_BUSCA = 100;

export type ParametrosBlog = {
  categoria: string | null;
  q: string | null;
  pagina: number;
};

type SearchParams = Record<string, string | string[] | undefined>;

/** Valor repetido no endereço usa o primeiro. */
function primeiro(valor: string | string[] | undefined): string | undefined {
  return Array.isArray(valor) ? valor[0] : valor;
}

/**
 * Lê `?categoria=`, `?q=` e `?pagina=` da listagem do blog. A busca é aparada e cortada em
 * 100 caracteres; vazia ou só com espaços vira `null`. Página que não é inteiro positivo
 * vira 1.
 */
export function lerParametros(sp: SearchParams): ParametrosBlog {
  const categoria = primeiro(sp.categoria) || null;
  const q = (primeiro(sp.q) ?? "").trim().slice(0, MAX_BUSCA).trim() || null;
  const bruta = primeiro(sp.pagina) ?? "";
  const numero = /^[1-9]\d*$/.test(bruta) ? Number(bruta) : 1;
  const pagina = Number.isSafeInteger(numero) ? numero : 1;
  return { categoria, q, pagina };
}
