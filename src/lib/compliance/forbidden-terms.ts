/**
 * Lista única de termos proibidos pelo CFFa (AD-003). A varredura do HTML na CI e a
 * validação ao salvar no admin usam esta função. Mudanças passam pela revisão da Onbind.
 *
 * Cada padrão roda sobre o texto em minúsculas e sem acentos.
 */
export const FORBIDDEN_TERMS = [
  { term: "teste grátis", pattern: /\bteste\s+gratis\b/g },
  { term: "grátis", pattern: /\bgratis\b/g },
  { term: "gratuito", pattern: /\bgratuitos?\b/g },
  { term: "gratuita", pattern: /\bgratuitas?\b/g },
  { term: "R$", pattern: /(?<![a-z0-9])r\s*\$/g },
  // Preço por extenso, em outra moeda, em centavos ou em parcelas (AP-07, AC 1).
  { term: "preço", pattern: /\bprecos?\b/g },
  { term: "valor em reais", pattern: /\d[\d.,]*\s*reais\b/g },
  { term: "moeda", pattern: /(?<![a-z0-9])(?:us\$|u\$s|€|£)/g },
  { term: "centavos", pattern: /(?<![\d.,])\d{1,3}(?:\.\d{3})*,\d{2}(?![\d,])/g },
  { term: "juros", pattern: /\bjuros\b/g },
  { term: "Nx", pattern: /\b\d{1,2}\s?x(?=\s+(?:de\s+)?\d)/g },
  // Prefixo: parcela, parcelas, parcelamento, parcelado.
  { term: "parcel", pattern: /\bparcel[a-z]*/g },
  { term: "desconto", pattern: /\bdescontos?\b/g },
  { term: "promoção", pattern: /\bpromoc(?:ao|oes)\b/g },
  { term: "sorteio", pattern: /\bsorteios?\b/g },
  // Palavra inteira: "compreender" e "compreensão" são permitidos.
  { term: "compre", pattern: /\bcompre\b/g },
  { term: "Dra.", pattern: /\bdra\b\.?/g },
] as const;

/** Frases legítimas que contêm um termo da lista. O termo dentro delas não é reportado. */
export const ALLOWED_PHRASES = ["promoção da saúde", "promoção de saúde"] as const;

export type ForbiddenTermMatch = {
  /** O termo da lista, como está em FORBIDDEN_TERMS. */
  term: string;
  /** O trecho como aparece no texto original. */
  match: string;
  /** Posição do trecho no texto original. */
  index: number;
  length: number;
};

/** Caracteres que não aparecem na tela (espaço de largura zero, hífen opcional, marcas de direção). */
const INVISIVEL = /[\p{Cf}\p{DI}]/u;
/** Destes, os que só vivem dentro de uma palavra: nunca separam duas. */
const DENTRO_DA_PALAVRA = /[\u00AD\u200C\u200D]/u;
/** O lugar de um ou mais invisíveis: pode estar no meio de uma palavra ("grá|tis") ou entre duas. */
const MARCA = "\u0001";

/**
 * Minúsculas sem acento, com o começo e o fim de cada posição normalizada no original.
 * NFKD decompõe também as formas de compatibilidade: "ª" vira "a" ("Drª" → "dra").
 * O mapa é por unidade de código (UTF-16), como os índices de string do JavaScript:
 * um emoji ocupa duas posições nos dois textos.
 */
function normalize(text: string) {
  let normalized = "";
  const starts: number[] = [];
  const ends: number[] = [];
  let index = 0;
  for (const char of text) {
    let plain: string;
    if (DENTRO_DA_PALAVRA.test(char)) plain = "";
    else if (INVISIVEL.test(char) || char === MARCA)
      plain = normalized.endsWith(MARCA) ? "" : MARCA;
    else
      plain = char
        .normalize("NFKD")
        .replace(/\p{Mn}/gu, "")
        .toLowerCase();
    for (let unit = 0; unit < plain.length; unit++) {
      normalized += plain[unit];
      starts.push(index);
      ends.push(index + char.length);
    }
    index += char.length;
  }
  return { normalized, starts, ends };
}

/**
 * O mesmo padrão, aceitando a marca antes de cada letra e no lugar de um espaço. Como a
 * marca não é letra, `\b` vale também ao lado dela: cada uma pode juntar ou separar.
 */
function comMarca(source: string): RegExp {
  const partes = source.match(/\\.|\[(?:\\.|[^\]])*\]|\(\?(?:<?[=!]|:)|\{[^}]*\}|[^]/g) ?? [];
  const novo = partes.map((parte) => {
    if (parte === "\\s") return `[\\s${MARCA}]`;
    if (parte === "\\b" || /^(?:\(\?.*|\{.*|[()|?*+])$/.test(parte)) return parte;
    return `(?:${MARCA}?${parte})`;
  });
  return new RegExp(novo.join(""), "g");
}

const termPatterns = FORBIDDEN_TERMS.map(({ term, pattern }) => ({
  term,
  pattern: comMarca(pattern.source),
}));

const allowedPatterns = [
  ...ALLOWED_PHRASES.map((phrase) => normalize(phrase).normalized.replace(/\s+/g, "\\s+")),
  // "Compreender", "compreensão" e suas formas, partidas por um caractere invisível.
  "\\bcompreen(?:d[a-z]{1,4}|s[a-z]{2,4})\\b",
].map(comMarca);

export function findForbiddenTerms(text: string): ForbiddenTermMatch[] {
  const { normalized, starts, ends } = normalize(text);
  /** Começo e fim do achado, sem a marca nas pontas. */
  const limites = (hit: RegExpExecArray): [number, number] => {
    let start = hit.index;
    let end = start + hit[0].length;
    while (normalized[start] === MARCA) start++;
    while (normalized[end - 1] === MARCA) end--;
    return [start, end];
  };

  const allowed = allowedPatterns.flatMap((p) => [...normalized.matchAll(p)].map(limites));
  const found = termPatterns.flatMap(({ term, pattern }) =>
    [...normalized.matchAll(pattern)]
      .map(limites)
      .filter(([start, end]) => !allowed.some(([from, to]) => start >= from && end <= to))
      .map(([start, end]) => ({ term, start: starts[start], end: ends[end - 1] })),
  );

  // Uma ocorrência dentro de outra maior ("grátis" em "teste grátis") conta uma vez.
  const kept = found.filter(
    (inner) =>
      !found.some(
        (outer) =>
          outer !== inner &&
          outer.start <= inner.start &&
          outer.end >= inner.end &&
          outer.end - outer.start > inner.end - inner.start,
      ),
  );

  return kept
    .sort((a, b) => a.start - b.start)
    .map(({ term, start, end }) => ({
      term,
      match: text.slice(start, end),
      index: start,
      length: end - start,
    }));
}
