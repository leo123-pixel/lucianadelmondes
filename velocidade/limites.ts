/** As 7 páginas medidas (E14, LN-01, AC 1). */
export const PAGINAS_MEDIDAS = [
  "/",
  "/aparelhos-auditivos",
  "/aparelhos-auditivos/beltone-envision",
  "/lp/avaliacao-auditiva",
  "/lp/aparelhos-auditivos",
  "/blog",
  "/blog/5-sinais-de-que-voce-nao-esta-ouvindo-bem",
] as const;

export type Medida = { nota: number; lcp: number; cls: number };
/** As medições de uma página; `null` quando o Lighthouse não conseguiu medir. */
export type Resultado = { pagina: string; medidas: Array<Medida | null> };

export const MEDICOES = 3;

const LIMITES = {
  nota: { passa: (v: number) => v >= 90, texto: (v: number) => `nota ${v}, mínimo 90` },
  lcp: {
    passa: (v: number) => v < 2500,
    texto: (v: number) => `LCP de ${Math.round(v)} ms, limite abaixo de 2500 ms`,
  },
  cls: {
    passa: (v: number) => v <= 0.1,
    texto: (v: number) => `CLS de ${v.toFixed(3)}, limite 0.1`,
  },
};

/** A mediana de cada medida, ou `null` se faltou alguma das medições. */
export function mediana({ medidas }: Resultado): Medida | null {
  if (medidas.length < MEDICOES || medidas.some((m) => !m)) return null;
  const meio = (nome: keyof Medida) =>
    medidas.map((m) => m![nome]).sort((a, b) => a - b)[Math.floor(medidas.length / 2)]!;
  return { nota: meio("nota"), lcp: meio("lcp"), cls: meio("cls") };
}

/** Uma linha por página que passa do limite, com a medida e o valor (LN-01, AC 4). */
export function foraDoLimite(resultados: Resultado[], nome: keyof Medida): string[] {
  return resultados.flatMap((r) => {
    const m = mediana(r);
    if (!m) return [`${r.pagina}: sem medida`];
    return LIMITES[nome].passa(m[nome]) ? [] : [`${r.pagina}: ${LIMITES[nome].texto(m[nome])}`];
  });
}
