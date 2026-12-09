import { describe, expect, it } from "vitest";
import { FORBIDDEN_TERMS, findForbiddenTerms } from "./forbidden-terms";

// Um caso por termo do critério DS-06 AC 1: [termo, frase, trecho esperado].
const CASES: Array<[string, string, string]> = [
  ["grátis", "Venha conhecer, é grátis.", "grátis"],
  ["gratuito", "Atendimento gratuito para todos.", "gratuito"],
  ["gratuita", "Consulta gratuita hoje.", "gratuita"],
  ["teste grátis", "Faça um teste grátis do aparelho.", "teste grátis"],
  ["R$", "A partir de R$ 99.", "R$"],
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
    const mixed = "Promoção da saúde, não promoção de preço.";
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
  });
});
