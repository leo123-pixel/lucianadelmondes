import { describe, expect, it } from "vitest";
import { lerFontes } from "./fontes";

describe("blog fontes", () => {
  it("keeps only text and http or https links", () => {
    const fontes = lerFontes([
      "[Referências científicas citadas no artigo, conforme o Código de Ética da Fonoaudiologia]",
      { text: "Organização Mundial da Saúde", url: "https://www.who.int/" },
      { text: "Fonte em http", url: "http://exemplo.com/estudo" },
      { text: "Fonte sem endereço" },
      { text: "Link perigoso", url: "javascript:alert(1)" },
      { text: "Outro protocolo", url: "ftp://exemplo.com/arquivo" },
      { text: "Endereço inválido", url: "não é url" },
    ]);

    expect(fontes).toEqual([
      {
        texto:
          "[Referências científicas citadas no artigo, conforme o Código de Ética da Fonoaudiologia]",
        url: null,
      },
      { texto: "Organização Mundial da Saúde", url: "https://www.who.int/" },
      { texto: "Fonte em http", url: "http://exemplo.com/estudo" },
      { texto: "Fonte sem endereço", url: null },
      { texto: "Link perigoso", url: null },
      { texto: "Outro protocolo", url: null },
      { texto: "Endereço inválido", url: null },
    ]);
  });

  it("drops empty items and items of another format", () => {
    expect(
      lerFontes([
        "",
        "   ",
        { text: "" },
        { text: "  ", url: "https://exemplo.com" },
        { url: "https://exemplo.com" },
        { text: 42 },
        42,
        null,
        ["texto"],
        "  Fonte válida  ",
      ]),
    ).toEqual([{ texto: "Fonte válida", url: null }]);
  });

  it("gives an empty list for json that is not a list", () => {
    expect(lerFontes(null)).toEqual([]);
    expect(lerFontes(undefined)).toEqual([]);
    expect(lerFontes("Fonte")).toEqual([]);
    expect(lerFontes({ text: "Fonte", url: "https://exemplo.com" })).toEqual([]);
    expect(lerFontes([])).toEqual([]);
  });
});
