// Regras do Lighthouse na CI (QA-01): as páginas medidas, onde fica cada relatório e o
// veredito pela mediana das execuções de cada página.

/** As 7 páginas do E14-03: Home, Vitrine, Modelo, as duas landings, Blog e Artigo. */
export const PAGINAS = [
  "/",
  "/aparelhos-auditivos",
  "/aparelhos-auditivos/beltone-envision",
  "/lp/avaliacao-auditiva",
  "/lp/aparelhos-auditivos",
  "/blog",
  "/blog/5-sinais-de-que-voce-nao-esta-ouvindo-bem",
];

/** Execuções por página; a mediana decide. */
export const EXECUCOES = 3;

export const NOTA_MINIMA = 90;
/** LCP de 2,5 s ou mais vira aviso, sem reprovar (AD-050). */
export const LCP_MAXIMO_MS = 2500;

export const PASTA = "lighthouse";

/** Caminho do relatório JSON de uma execução, sempre dentro de `lighthouse/`. */
export function caminhoDoRelatorio(pagina, execucao) {
  const nome = pagina === "/" ? "home" : pagina.replace(/^\//, "").replaceAll("/", "--");
  return `${PASTA}/${nome}-${execucao}.report.json`;
}

/** Cada execução a fazer: página, número (1 a 3) e onde guardar o relatório. */
export function execucoes() {
  return PAGINAS.flatMap((pagina) =>
    Array.from({ length: EXECUCOES }, (_, i) => ({
      pagina,
      execucao: i + 1,
      relatorio: caminhoDoRelatorio(pagina, i + 1),
    })),
  );
}

export function mediana(numeros) {
  const ordem = [...numeros].sort((a, b) => a - b);
  const meio = Math.floor(ordem.length / 2);
  return ordem.length % 2 ? ordem[meio] : (ordem[meio - 1] + ordem[meio]) / 2;
}

/** Status HTTP do documento principal, lido dos pedidos de rede do relatório. */
function statusDoDocumento(lhr) {
  const itens = lhr?.audits?.["network-requests"]?.details?.items ?? [];
  const documento = itens.find((i) => i.resourceType === "Document");
  return documento?.statusCode ?? null;
}

/** Lê uma execução: `{ pagina, lhr }` do Lighthouse, ou `{ pagina, erro }` quando ele falhou. */
function lerExecucao({ pagina, lhr, erro }) {
  if (erro || !lhr) return { pagina, problema: `o Lighthouse não abriu a página (${erro})` };
  const status = statusDoDocumento(lhr);
  if (status !== null && status !== 200) return { pagina, problema: `respondeu ${status}` };
  const score = lhr.categories?.performance?.score;
  const lcp = lhr.audits?.["largest-contentful-paint"]?.numericValue;
  if (lhr.runtimeError || typeof score !== "number" || typeof lcp !== "number") {
    const codigo = lhr.runtimeError?.code ?? "sem nota";
    return { pagina, problema: `o Lighthouse não abriu a página (${codigo})` };
  }
  if (status === null) return { pagina, problema: "respondeu sem status" };
  return { pagina, nota: Math.round(score * 100), lcp };
}

const segundos = (ms) => `${(ms / 1000).toFixed(1).replace(".", ",")} s`;

/**
 * Veredito das execuções. Uma página reprova quando alguma execução não respondeu 200 ou não
 * abriu ou quando a mediana da nota fica abaixo de 90. Mediana do LCP de 2,5 s ou mais vira
 * aviso, sem reprovar (AD-050). Cada falha e cada aviso nomeiam a página e o valor.
 */
export function veredito(resultados) {
  const porPagina = new Map();
  for (const r of resultados) {
    const lida = lerExecucao(r);
    porPagina.set(r.pagina, [...(porPagina.get(r.pagina) ?? []), lida]);
  }
  const falhas = [];
  const avisos = [];
  const tabela = [];
  for (const [pagina, lidas] of porPagina) {
    const problema = lidas.find((l) => l.problema);
    if (problema) {
      falhas.push(`${pagina}: ${problema.problema}`);
      tabela.push({ pagina, nota: null, lcp: null });
      continue;
    }
    const nota = mediana(lidas.map((l) => l.nota));
    const lcp = mediana(lidas.map((l) => l.lcp));
    tabela.push({ pagina, nota, lcp });
    if (nota < NOTA_MINIMA) falhas.push(`${pagina}: nota ${nota} (mínimo ${NOTA_MINIMA})`);
    if (lcp >= LCP_MAXIMO_MS)
      avisos.push(`${pagina}: LCP ${segundos(lcp)} (precisa ficar abaixo de 2,5 s)`);
  }
  return { ok: falhas.length === 0, falhas, avisos, tabela };
}
