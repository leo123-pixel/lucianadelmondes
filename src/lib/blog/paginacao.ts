/** Artigos por página da grade (Q45, AD-036). */
export const POR_PAGINA = 6;

/** `filtrado`: há categoria ou busca; aí não há destaque. */
type Entrada = { filtrado: boolean };

/**
 * O que pedir ao banco para uma página. Sem filtro nem busca, a página 1 pede o destaque e
 * mais 6; a página n pede 6 a partir do artigo `1 + (n - 1) * 6`. Com filtro, 6 por página.
 */
export function planoDaPagina({ filtrado, pagina }: Entrada & { pagina: number }): {
  offset: number;
  limit: number;
  comDestaque: boolean;
} {
  if (filtrado) return { offset: (pagina - 1) * POR_PAGINA, limit: POR_PAGINA, comDestaque: false };
  if (pagina === 1) return { offset: 0, limit: POR_PAGINA + 1, comDestaque: true };
  return { offset: 1 + (pagina - 1) * POR_PAGINA, limit: POR_PAGINA, comDestaque: false };
}

/** Número de páginas, no mínimo 1. Sem filtro, o destaque não conta na grade. */
export function totalDePaginas({ filtrado, total }: Entrada & { total: number }): number {
  const naGrade = filtrado ? total : total - 1;
  return Math.max(1, Math.ceil(naGrade / POR_PAGINA));
}

export function foraDoAlcance(pagina: number, totalDePaginas: number): boolean {
  return pagina > totalDePaginas;
}
