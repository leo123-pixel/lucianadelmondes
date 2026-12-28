import { describe, expect, it } from "vitest";
import {
  type CampoDeLinhas,
  type CampoDeTexto,
  enderecoDoModelo,
  lerModelo,
  LIMITES,
  modeloVazio,
  validarModelo,
  type ValoresModelo,
} from "./modelo";

const ID = "11111111-1111-4111-8111-111111111111";
const valores = (extra: Partial<ValoresModelo> = {}): ValoresModelo => ({
  ...modeloVazio(ID),
  nome: "Beltone Teste",
  resumo: "Um resumo.",
  ...extra,
});
const erros = (extra: Partial<ValoresModelo>, novo = true) => {
  const r = validarModelo(valores(extra), { novo });
  return r.ok ? {} : r.erros;
};

describe("lerModelo", () => {
  it("reads every field of the form", () => {
    const dados = new FormData();
    dados.set("id", ID);
    dados.set("nome", "Beltone Teste");
    dados.set("recursos", "Um\r\nDois");
    dados.append("graus", "leve");
    dados.append("graus", "severa");
    dados.set("recarregavel", "on");
    expect(lerModelo(dados)).toEqual({
      ...modeloVazio(ID),
      nome: "Beltone Teste",
      recursos: "Um\nDois",
      graus: ["leve", "severa"],
      recarregavel: true,
    });
  });
});

describe("enderecoDoModelo", () => {
  it("turns the name into an address", () => {
    expect(enderecoDoModelo("  Beltone Rely 2: Ação & Cia. ")).toBe("beltone-rely-2-acao-cia");
  });
});

describe("validarModelo", () => {
  it("gives the bank what the form says, without blank lines and unknown options", () => {
    const r = validarModelo(
      valores({
        nome: "  Beltone Teste ",
        rotulo: " ",
        recursos: " Um \n\n Dois ",
        graus: ["severa", "inventado", "leve"],
        discreto: true,
      }),
      { novo: true },
    );
    expect(r).toEqual({
      ok: true,
      dados: {
        slug: "beltone-teste",
        name: "Beltone Teste",
        label: null,
        summary: "Um resumo.",
        description: null,
        indicated_for: null,
        technology_level: null,
        hearing_loss_degrees: ["leve", "severa"],
        styles: [],
        features: ["Um", "Dois"],
        colors: [],
        rechargeable: false,
        connectivity: [],
        is_discreet: true,
      },
    });
  });

  it("requires name and summary", () => {
    expect(erros({ nome: " ", resumo: "" })).toEqual({
      nome: { mensagem: "Preencha este campo." },
      resumo: { mensagem: "Preencha este campo." },
    });
    expect(erros({ nome: "!!!" })).toEqual({ nome: { mensagem: "Preencha este campo." } });
  });

  it("refuses each field over its limit", () => {
    for (const [campo, limite] of Object.entries(LIMITES) as [CampoDeTexto, number][]) {
      expect(erros({ [campo]: "a".repeat(limite) }), campo).toEqual({});
      expect(erros({ [campo]: "a".repeat(limite + 1) }), campo).toEqual({
        [campo]: { mensagem: `Use até ${limite} caracteres. Agora são ${limite + 1}.` },
      });
    }
    for (const campo of ["recursos", "cores"] as CampoDeLinhas[]) {
      const cheio = Array(12).fill("a".repeat(160)).join("\n");
      expect(erros({ [campo]: cheio }), campo).toEqual({});
      expect(erros({ [campo]: `${cheio}\nmais` }), campo).toEqual({
        [campo]: { mensagem: "Use até 12 linhas. Agora são 13." },
      });
      expect(erros({ [campo]: `um\n${"a".repeat(161)}` }), campo).toEqual({
        [campo]: { mensagem: "Use até 160 caracteres por linha. A linha 2 tem 161." },
      });
    }
  });

  it("refuses the reserved address", () => {
    const nome = { nome: { mensagem: "Já existe um modelo com este nome." } };
    expect(erros({ nome: "Apps e acessórios" })).toEqual(nome);
    // Na edição o endereço não muda, então o nome pode.
    expect(erros({ nome: "Apps e acessórios" }, false)).toEqual({});
  });

  it("refuses a forbidden term in every text field", () => {
    const campos = [...Object.keys(LIMITES), "recursos", "cores"] as (
      CampoDeTexto | CampoDeLinhas
    )[];
    expect(campos).toHaveLength(8);
    for (const campo of campos) {
      expect(erros({ [campo]: "Com teste grátis" }), campo).toEqual({
        [campo]: {
          mensagem: "Este termo não pode aparecer no site. Troque para salvar.",
          trechos: [
            { texto: "Com ", proibido: false },
            { texto: "teste grátis", proibido: true },
          ],
        },
      });
    }
  });
});
