import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import {
  type DepsEnviarFoto,
  enviarFoto,
  estadoDaFoto,
  type EstadoFoto,
} from "@/lib/admin/vitrine/fotos";
import { FormFoto } from "./form-foto";

const FOTO = new File(["foto"], "foto.jpg", { type: "image/jpeg" });

/** O formulário com a conferência de verdade; o arquivo e o banco são simulados. */
function abrir(extra: Partial<DepsEnviarFoto> = {}) {
  const acao = vi.fn(async (e: EstadoFoto, dados: FormData) => {
    const resultado = await enviarFoto("m1", dados, e.rodada, {
      preparar: async () => Buffer.from("webp"),
      gravadas: async () => [],
      gravarArquivo: async () => {},
      gravarLinha: async () => "gravada",
      apagarLinha: async () => {},
      apagarArquivo: async () => {},
      novoId: () => "novo",
      ...extra,
    });
    return resultado ?? e;
  });
  render(<FormFoto acao={acao} modelo="m1" inicial={estadoDaFoto("f1")} />);
  return acao;
}
const arquivo = () => screen.getByLabelText("Arquivo da foto");
const descricao = () => screen.getByRole("textbox", { name: "Descrição da foto" });
const enviar = () => userEvent.click(screen.getByRole("button", { name: "Enviar foto" }));

describe("FormFoto", () => {
  it("shows the missing description", async () => {
    abrir();
    await userEvent.upload(arquivo(), FOTO);
    await enviar();
    await vi.waitFor(() =>
      expect(descricao()).toHaveAccessibleDescription(
        "Atenção: Descreva a foto para quem não pode ver.",
      ),
    );
    await vi.waitFor(() => expect(descricao()).toHaveFocus());
  });

  it("highlights the forbidden term", async () => {
    abrir();
    await userEvent.upload(arquivo(), FOTO);
    await userEvent.type(descricao(), "Aparelho em promoção");
    await enviar();
    expect(await screen.findByText("promoção", { selector: "mark" })).toBeInTheDocument();
    expect(descricao()).toHaveValue("Aparelho em promoção");
  });

  it("refuses a big file before sending", async () => {
    const acao = abrir();
    const grande = new File([new Uint8Array(4 * 1024 * 1024 + 1)], "grande.jpg", {
      type: "image/jpeg",
    });
    await userEvent.upload(arquivo(), grande);
    await userEvent.type(descricao(), "Aparelho na mão");
    await enviar();
    expect(arquivo()).toHaveAccessibleDescription(
      "Atenção: Envie uma foto JPG, PNG ou WebP de até 4 MB.",
    );
    expect(descricao()).toHaveValue("Aparelho na mão");
    expect(acao).not.toHaveBeenCalled();
  });

  it("shows the failed sending", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    abrir({
      gravarArquivo: async () => {
        throw new Error("storage fora");
      },
    });
    await userEvent.upload(arquivo(), FOTO);
    await userEvent.type(descricao(), "Aparelho na mão");
    await enviar();
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Não foi possível enviar a foto. Tente de novo.",
    );
    expect(descricao()).toHaveValue("Aparelho na mão");
  });
});
