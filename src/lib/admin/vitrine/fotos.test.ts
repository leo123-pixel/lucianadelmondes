import { beforeEach, describe, expect, it, vi } from "vitest";
import { type DepsEnviarFoto, enviarFoto } from "./fotos";

const MODELO = "11111111-1111-4111-8111-111111111111";
const ID = "22222222-2222-4222-8222-222222222222";
const CAMINHO = `media/vitrine/${MODELO}/${ID}.webp`;
const WEBP = Buffer.from("webp");

const envio = (descricao = " Aparelho na mão. ") => {
  const dados = new FormData();
  dados.set("id", ID);
  dados.set("arquivo", new File(["foto"], "foto.jpg"));
  dados.set("descricao", descricao);
  return dados;
};
const deps = {
  preparar: vi.fn<DepsEnviarFoto["preparar"]>(),
  gravadas: vi.fn<DepsEnviarFoto["gravadas"]>(),
  gravarArquivo: vi.fn<DepsEnviarFoto["gravarArquivo"]>(),
  gravarLinha: vi.fn<DepsEnviarFoto["gravarLinha"]>(),
  apagarLinha: vi.fn<DepsEnviarFoto["apagarLinha"]>(),
  apagarArquivo: vi.fn<DepsEnviarFoto["apagarArquivo"]>(),
  novoId: () => "novo",
};
const enviar = (dados = envio()) => enviarFoto(MODELO, dados, 0, deps);

describe("enviarFoto", () => {
  beforeEach(() => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    deps.preparar.mockReset().mockResolvedValue(WEBP);
    deps.gravadas.mockReset().mockResolvedValue([
      { id: "a", descricao: "Primeira", ordem: 1 },
      { id: "b", descricao: "Segunda", ordem: 4 },
    ]);
    deps.gravarArquivo.mockReset().mockResolvedValue();
    deps.gravarLinha.mockReset().mockResolvedValue("gravada");
    deps.apagarLinha.mockReset().mockResolvedValue();
    deps.apagarArquivo.mockReset().mockResolvedValue();
  });

  it("saves the photo at the end", async () => {
    expect(await enviar()).toBeNull();
    expect(deps.gravarArquivo).toHaveBeenCalledExactlyOnceWith(CAMINHO, WEBP);
    expect(deps.gravarLinha).toHaveBeenCalledExactlyOnceWith({
      id: ID,
      caminho: CAMINHO,
      descricao: "Aparelho na mão.",
      ordem: 5,
    });
    expect(deps.apagarArquivo).not.toHaveBeenCalled();
  });

  it("saves nothing without a photo or a description", async () => {
    deps.preparar.mockResolvedValue(null);
    expect(await enviar(envio(" "))).toMatchObject({
      rodada: 1,
      erros: {
        arquivo: { mensagem: "Envie uma foto JPG, PNG ou WebP de até 4 MB." },
        descricao: { mensagem: "Descreva a foto para quem não pode ver." },
      },
    });
    expect(deps.gravarArquivo).not.toHaveBeenCalled();
  });

  it("saves nothing when the storage fails", async () => {
    deps.gravarArquivo.mockRejectedValue(new Error("storage fora"));
    expect(await enviar()).toMatchObject({
      descricao: " Aparelho na mão. ",
      falha: "Não foi possível enviar a foto. Tente de novo.",
    });
    expect(deps.gravarLinha).not.toHaveBeenCalled();
  });

  it("deletes the file when the row fails", async () => {
    deps.gravarLinha.mockRejectedValue(new Error("banco fora"));
    expect(await enviar()).toMatchObject({
      falha: "Não foi possível enviar a foto. Tente de novo.",
    });
    expect(deps.apagarLinha).toHaveBeenCalledWith(ID);
    expect(deps.apagarArquivo).toHaveBeenCalledWith(CAMINHO);
  });

  it("keeps the file when it cannot tell whether the row was saved", async () => {
    deps.gravarLinha.mockRejectedValue(new Error("sem resposta"));
    deps.apagarLinha.mockRejectedValue(new Error("sem resposta"));
    expect(await enviar()).toMatchObject({
      falha: "Não foi possível enviar a foto. Tente de novo.",
    });
    expect(deps.apagarArquivo).not.toHaveBeenCalled();
  });

  it("refuses the ninth photo", async () => {
    const oito = Array.from({ length: 8 }, (_, i) => ({
      id: `f${i}`,
      descricao: "Foto",
      ordem: i,
    }));
    deps.gravadas.mockResolvedValue(oito);
    expect(await enviar()).toMatchObject({ falha: "Use até 8 fotos por modelo." });
    expect(deps.gravarArquivo).not.toHaveBeenCalled();
    // Outra janela enviou a oitava no meio do caminho: o banco recusa e o arquivo sai.
    deps.gravadas.mockResolvedValue(oito.slice(1));
    deps.gravarLinha.mockResolvedValue("cheio");
    expect(await enviar()).toMatchObject({ falha: "Use até 8 fotos por modelo." });
    expect(deps.apagarArquivo).toHaveBeenCalledWith(CAMINHO);
  });

  it("saves once when sent twice and never swaps a saved file", async () => {
    deps.gravadas.mockResolvedValue([{ id: ID, descricao: "Aparelho na mão.", ordem: 1 }]);
    expect(await enviar()).toBeNull();
    expect(deps.gravarArquivo).not.toHaveBeenCalled();
    expect(await enviar(envio("Outra foto."))).toBeNull();
    expect(deps.gravarLinha.mock.calls[0][0].id).toBe("novo");
  });
});
