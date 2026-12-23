import { describe, expect, it } from "vitest";
import { FORBIDDEN_TERMS, findForbiddenTerms } from "./forbidden-terms";

// Um caso por termo do critério DS-06 AC 1: [termo, frase, trecho esperado].
const CASES: Array<[string, string, string]> = [
  ["grátis", "Venha conhecer, é grátis.", "grátis"],
  ["gratuito", "Atendimento gratuito para todos.", "gratuito"],
  ["gratuita", "Consulta gratuita hoje.", "gratuita"],
  ["teste grátis", "Faça um teste grátis do aparelho.", "teste grátis"],
  ["R$", "A partir de R$ 99.", "R$"],
  ["preço", "Consulte o preço na clínica.", "preço"],
  ["valor em reais", "Sai por 3.990 reais.", "3.990 reais"],
  ["moeda", "Custa US$ 2.000 lá fora.", "US$"],
  ["centavos", "A partir de 4.500,00 na clínica.", "4.500,00"],
  ["juros", "Pagamento sem juros.", "juros"],
  ["Nx", "Leve em 10x de 299.", "10x"],
  ["parcel", "Parcelamento em dez vezes.", "Parcelamento"],
  ["desconto", "Ganhe desconto na adaptação.", "desconto"],
  ["promoção", "Aproveite a promoção de março.", "promoção"],
  ["sorteio", "Participe do sorteio.", "sorteio"],
  ["compre", "Compre já o seu aparelho.", "Compre"],
  ["Dra.", "Atendimento com a Dra. Luciana.", "Dra."],
];

describe("forbidden terms", () => {
  it("finds every listed term", () => {
    expect(CASES.map(([term]) => term).sort()).toEqual(
      FORBIDDEN_TERMS.map(({ term }) => term).sort(),
    );
    for (const [term, text, excerpt] of CASES) {
      const found = findForbiddenTerms(text);
      expect(found, text).toEqual([
        { term, match: excerpt, index: text.indexOf(excerpt), length: excerpt.length },
      ]);
    }

    const text = "Grátis hoje e desconto amanhã; depois, outro desconto.";
    expect(findForbiddenTerms(text).map(({ term, index }) => [term, index])).toEqual([
      ["grátis", 0],
      ["desconto", text.indexOf("desconto")],
      ["desconto", text.lastIndexOf("desconto")],
    ]);
  });

  it("ignores case and accents", () => {
    for (const [term, text] of [
      ["grátis", "GRATIS"],
      ["grátis", "Gratís"],
      ["promoção", "PROMOCAO"],
      ["promoção", "promoções da semana"],
      ["gratuito", "GRATUITO"],
      ["Dra.", "dra. Luciana"],
      ["R$", "r$ 10"],
      ["parcel", "PARCELADO"],
    ] as const) {
      expect(
        findForbiddenTerms(text).map((found) => found.term),
        text,
      ).toEqual([term]);
    }
    // A posição é a do texto original, mesmo com acentos antes do termo.
    const text = "Atenção: ÁUDIO grátis";
    expect(findForbiddenTerms(text)[0]).toMatchObject({
      index: text.indexOf("grátis"),
      match: "grátis",
    });
  });

  it("skips allowed phrases", () => {
    expect(findForbiddenTerms("Trabalhamos pela promoção da saúde auditiva.")).toEqual([]);
    expect(findForbiddenTerms("PROMOÇÃO DE SAÚDE na escola")).toEqual([]);
    const mixed = "Promoção da saúde, não promoção de março.";
    expect(findForbiddenTerms(mixed)).toEqual([
      {
        term: "promoção",
        match: "promoção",
        index: mixed.lastIndexOf("promoção"),
        length: "promoção".length,
      },
    ]);
  });

  it("returns empty for clean text", () => {
    expect(findForbiddenTerms("")).toEqual([]);
    expect(
      findForbiddenTerms(
        "Agende sua avaliação auditiva. Vamos compreender juntos a sua audição com Luciana Delmondes, Fonoaudióloga. Drama e dragão não contam.",
      ),
    ).toEqual([]);
    // Números e palavras comuns que não são preço.
    expect(
      findForbiddenTerms(
        "24 anos de experiência, 40 minutos de avaliação, proteção IP68, histórias reais, valorize sua audição, 2x mais claro, CNPJ 66.299.768/0001-16, (67) 99127-2015.",
      ),
    ).toEqual([]);
  });

  it("keeps positions after an emoji", () => {
    const text = "👂 Avaliação 🦻🏽 grátis e 😀 R$ 10";
    const found = findForbiddenTerms(text);
    expect(found).toEqual([
      { term: "grátis", match: "grátis", index: text.indexOf("grátis"), length: 6 },
      { term: "R$", match: "R$", index: text.indexOf("R$"), length: 2 },
    ]);
    for (const hit of found) expect(text.slice(hit.index, hit.index + hit.length)).toBe(hit.match);
  });

  it("finds Dra with the ordinal indicator", () => {
    for (const text of ["Drª Luciana", "com a DRª. Luciana", "a drª, fonoaudióloga"]) {
      const found = findForbiddenTerms(text);
      expect(found, text).toHaveLength(1);
      expect(found[0].term).toBe("Dra.");
      expect(text.slice(found[0].index, found[0].index + found[0].length)).toBe(found[0].match);
      expect(found[0].match.toLowerCase()).toMatch(/^drª\.?$/);
    }
    // "Drº" (masculino) e palavras com "dra" dentro não são o termo.
    expect(findForbiddenTerms("Drº Paulo, drama, Sandra")).toEqual([]);
  });

  // E14 (LN-04, AC 3 a 5).
  const achados = (text: string) =>
    findForbiddenTerms(text).map(({ term, match }) => [term, match]);

  it("findForbiddenTerms finds R $ with any space", () => {
    for (const espaco of ["", " ", "  ", "\u00A0", "\u202F", "\u2009", "\n", "\t"]) {
      const text = `Sai por R${espaco}$ 10 na clínica`;
      expect(achados(text), JSON.stringify(espaco)).toEqual([["R$", `R${espaco}$`]]);
    }
    expect(achados("Valor $ e mar $")).toEqual([]);
  });

  it("findForbiddenTerms finds a term with an invisible character", () => {
    for (const oculto of [
      "\u200B",
      "\u200C",
      "\u200D",
      "\u2060",
      "\uFEFF",
      "\u00AD",
      "\u200E",
      "\u202E",
    ]) {
      const nome = `U+${oculto.charCodeAt(0).toString(16)}`;
      expect(achados(`É grá${oculto}tis hoje`), nome).toEqual([["grátis", `grá${oculto}tis`]]);
      expect(achados(`Por R${oculto}$ 10`), nome).toEqual([["R$", `R${oculto}$`]]);
      expect(achados(`Com a D${oculto}ra. Luciana`), nome).toEqual([["Dra.", `D${oculto}ra.`]]);
    }
    // Entre duas palavras, o invisível não esconde nenhuma das duas.
    for (const oculto of ["\u200B", "\u2060", "\uFEFF"]) {
      expect(achados(`Faça${oculto}grátis${oculto}hoje`)).toEqual([["grátis", "grátis"]]);
      expect(achados(`Um teste${oculto}grátis`)).toEqual([
        ["teste grátis", `teste${oculto}grátis`],
      ]);
      // Dentro e ao lado do termo ao mesmo tempo.
      const partido = `grá${oculto}tis`;
      expect(achados(`Faça${oculto}${partido}`)).toEqual([["grátis", partido]]);
      expect(achados(`É ${partido}${oculto}hoje`)).toEqual([["grátis", partido]]);
      expect(achados(`Um teste${oculto}${oculto}${partido}`)).toEqual([
        ["teste grátis", `teste${oculto}${oculto}${partido}`],
      ]);
      expect(achados(`Compre${oculto}agora`)).toEqual([["compre", "Compre"]]);
    }
  });

  it("findForbiddenTerms still accepts the allowed phrases and words", () => {
    for (const text of [
      "promoção da saúde",
      "promoção de saúde",
      "Trabalhamos pela promo\u00ADção da saúde.",
      "compreender",
      "compreensão",
      "Ajuda a compre\u00ADender a fala",
      ...["\u200B", "\u2060", "\uFEFF"].flatMap((oculto) => [
        `compre${oculto}ender`,
        `compre${oculto}ensão`,
        `com${oculto}pre${oculto}endemos`,
        `promoção da sa${oculto}úde`,
        `promo${oculto}ção${oculto}de saúde`,
      ]),
      "Uma família 👨\u200D👩\u200D👧 na clínica",
    ]) {
      expect(achados(text), text).toEqual([]);
    }
  });
});
