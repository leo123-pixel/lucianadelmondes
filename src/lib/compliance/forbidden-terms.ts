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

/**
 * Minúsculas sem acento, com o começo e o fim de cada posição normalizada no original.
 * NFKD decompõe também as formas de compatibilidade: "ª" vira "a" ("Drª" → "dra").
 * O mapa é por unidade de código (UTF-16), como os índices de string do JavaScript:
 * um emoji ocupa duas posições nos dois textos. Um caractere invisível some ou, com
 * `separa`, vira espaço.
 */
function normalize(text: string, separa = false) {
  let normalized = "";
  const starts: number[] = [];
  const ends: number[] = [];
  let index = 0;
  for (const char of text) {
    const plain = INVISIVEL.test(char)
      ? separa && !DENTRO_DA_PALAVRA.test(char)
        ? " "
        : ""
      : char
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

const allowedPatterns = ALLOWED_PHRASES.map(
  (phrase) => new RegExp(normalize(phrase).normalized.replace(/\s+/g, "\\s+"), "g"),
);

type Trecho = { term: string; start: number; end: number };

/** Os termos de uma leitura do texto, com as posições do original. */
function lerTermos(text: string, separa: boolean): Trecho[] {
  const { normalized, starts, ends } = normalize(text, separa);

  const allowed: Array<[number, number]> = [];
  for (const pattern of allowedPatterns) {
    for (const found of normalized.matchAll(pattern)) {
      allowed.push([found.index, found.index + found[0].length]);
    }
  }
  const insideAllowed = (start: number, end: number) =>
    allowed.some(([from, to]) => start >= from && end <= to);

  const found: Trecho[] = [];
  for (const { term, pattern } of FORBIDDEN_TERMS) {
    for (const hit of normalized.matchAll(pattern)) {
      const start = hit.index;
      const end = start + hit[0].length;
      if (!insideAllowed(start, end)) {
        found.push({ term, start: starts[start], end: ends[end - 1] });
      }
    }
  }
  return found;
}

export function findForbiddenTerms(text: string): ForbiddenTermMatch[] {
  const found = lerTermos(text, false);
  // Um caractere invisível pode partir uma palavra ("grá|tis") ou colar duas ("teste|grátis"):
  // o texto é lido dos dois jeitos.
  if (INVISIVEL.test(text)) {
    for (const outro of lerTermos(text, true)) {
      const repetido = found.some(
        (t) => t.term === outro.term && t.start === outro.start && t.end === outro.end,
      );
      if (!repetido) found.push(outro);
    }
  }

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
