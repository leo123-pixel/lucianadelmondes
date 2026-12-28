import { describe, expect, it } from "vitest";
import { validarDescricao } from "./regras-da-foto";

describe("validarDescricao", () => {
  it("refuses an empty description", () => {
    for (const vazia of ["", "  \n "])
      expect(validarDescricao(vazia)).toEqual({
        mensagem: "Descreva a foto para quem não pode ver.",
      });
  });

  it("refuses a long text and a forbidden term", () => {
    expect(validarDescricao(` ${"a".repeat(160)} `)).toBeNull();
    expect(validarDescricao("a".repeat(161))).toEqual({
      mensagem: "Use até 160 caracteres. Agora são 161.",
    });
    expect(validarDescricao("Aparelho em promoção")).toEqual({
      mensagem: "Este termo não pode aparecer no site. Troque para salvar.",
      trechos: [
        { texto: "Aparelho em ", proibido: false },
        { texto: "promoção", proibido: true },
      ],
    });
  });
});
