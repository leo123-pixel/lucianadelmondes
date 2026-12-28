import { beforeEach, describe, expect, it, vi } from "vitest";
import { modeloVazio, type ValoresModelo } from "./modelo";
import { type DepsSalvarModelo, salvarModelo } from "./salvar-modelo";

const ID = "11111111-1111-4111-8111-111111111111";
const OUTRO = "22222222-2222-4222-8222-222222222222";
const VERSAO = "2026-12-22T10:00:00.123456+00:00";
const envio = (extra: Record<string, string> = {}) => {
  const dados = new FormData();
  for (const [nome, valor] of Object.entries({
    id: ID,
    versao: "",
    nome: "Beltone Teste",
    resumo: "Um resumo.",
    apps: "a1",
    ...extra,
  }))
    dados.set(nome, valor);
  return dados;
};
const SALVO: ValoresModelo = {
  ...modeloVazio(ID),
  nome: "Beltone Teste",
  resumo: "Um resumo.",
  apps: ["a1"],
};
const deps = {
  gravar: vi.fn<DepsSalvarModelo["gravar"]>(),
  ler: vi.fn<DepsSalvarModelo["ler"]>(),
  novoId: () => OUTRO,
};

describe("salvarModelo", () => {
  beforeEach(() => {
    deps.gravar.mockReset().mockResolvedValue("criado");
    deps.ler.mockReset().mockResolvedValue(SALVO);
  });

  it("sends a new model to its page", async () => {
    expect(await salvarModelo(envio(), 0, deps)).toEqual({ salvo: ID, aviso: "criado" });
    expect(deps.gravar).toHaveBeenCalledExactlyOnceWith(
      ID,
      null,
      expect.objectContaining({ slug: "beltone-teste", name: "Beltone Teste" }),
      ["a1"],
    );
  });

  it("saves an edit", async () => {
    deps.gravar.mockResolvedValue("salvo");
    expect(await salvarModelo(envio({ versao: VERSAO }), 0, deps)).toEqual({
      salvo: ID,
      aviso: "salvo",
    });
    expect(deps.gravar).toHaveBeenCalledExactlyOnceWith(ID, VERSAO, expect.anything(), ["a1"]);
  });

  it("does not save an invalid form", async () => {
    const estado = await salvarModelo(envio({ resumo: "" }), 2, deps);
    expect(estado).toMatchObject({
      rodada: 3,
      valores: { nome: "Beltone Teste" },
      erros: { resumo: { mensagem: "Preencha este campo." } },
    });
    expect(deps.gravar).not.toHaveBeenCalled();
  });

  it("shows the repeated name in the form", async () => {
    deps.gravar.mockResolvedValue("nome-repetido");
    expect(await salvarModelo(envio(), 0, deps)).toMatchObject({
      valores: { nome: "Beltone Teste" },
      erros: { nome: { mensagem: "Já existe um modelo com este nome." } },
      falha: null,
    });
  });

  it("refuses an old version", async () => {
    deps.gravar.mockResolvedValue("mudou");
    expect(await salvarModelo(envio({ versao: VERSAO }), 0, deps)).toMatchObject({
      versao: VERSAO,
      valores: { nome: "Beltone Teste" },
      falha:
        "Este modelo mudou enquanto você editava. Recarregue a página para ver a versão atual.",
    });
  });

  it("keeps the text when the database is out", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    deps.gravar.mockRejectedValue(new Error("banco fora"));
    expect(await salvarModelo(envio(), 0, deps)).toMatchObject({
      valores: { nome: "Beltone Teste", resumo: "Um resumo.", apps: ["a1"] },
      falha: "Não foi possível salvar. Tente de novo.",
    });
  });

  it("saves once when sent twice", async () => {
    deps.gravar.mockResolvedValue("repetido");
    expect(await salvarModelo(envio(), 0, deps)).toEqual({ salvo: ID, aviso: "criado" });
    expect(deps.gravar).toHaveBeenCalledOnce();
  });

  it("saves another model sent from the same form", async () => {
    deps.gravar.mockResolvedValueOnce("repetido").mockResolvedValueOnce("criado");
    expect(await salvarModelo(envio({ nome: "Beltone Outro" }), 0, deps)).toEqual({
      salvo: OUTRO,
      aviso: "criado",
    });
    expect(deps.gravar.mock.calls.map(([id]) => id)).toEqual([ID, OUTRO]);
  });
});
