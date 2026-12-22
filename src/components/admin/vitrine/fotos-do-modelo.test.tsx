import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { salvarDescricao } from "@/lib/admin/vitrine/fotos";
import { FotosDoModelo } from "./fotos-do-modelo";

const FOTOS = [
  { id: "f1", caminho: "beltone/1.webp", endereco: "/beltone/1.webp", descricao: "Na mão" },
  { id: "f2", caminho: "beltone/2.webp", endereco: "/beltone/2.webp", descricao: "Na orelha" },
];
const gravar = vi.fn(async () => true);
const mostrar = (remover = "") =>
  render(
    <FotosDoModelo
      modelo="m1"
      fotos={FOTOS}
      remover={remover}
      salva=""
      acaoDescricao={async (e, dados) => {
        const resultado = await salvarDescricao(dados, e.rodada, { gravar });
        return typeof resultado === "string" ? e : resultado;
      }}
      acaoRemover={vi.fn()}
    />,
  );

describe("FotosDoModelo", () => {
  it("lists the photos in order with their controls", () => {
    mostrar();
    const itens = screen.getAllByRole("listitem");
    expect(itens).toHaveLength(2);
    FOTOS.forEach((foto, i) => {
      const item = within(itens[i]);
      expect(item.getByRole("img", { name: foto.descricao })).toBeInTheDocument();
      expect(item.getByRole("textbox", { name: "Descrição" })).toHaveValue(foto.descricao);
      expect(item.getByRole("button", { name: "Salvar descrição" })).toBeInTheDocument();
      expect(item.getByRole("link", { name: `Remover a foto ${i + 1}` })).toHaveAttribute(
        "href",
        `/admin/vitrine/m1?remover=${foto.id}#fotos`,
      );
    });
    expect(screen.queryByText("Remover esta foto do modelo?")).toBeNull();
  });

  it("asks before removing", () => {
    mostrar("f2");
    const [primeira, segunda] = screen.getAllByRole("listitem");
    expect(within(primeira).queryByRole("button", { name: "Remover foto" })).toBeNull();
    expect(within(segunda).getByText("Remover esta foto do modelo?")).toBeInTheDocument();
    expect(within(segunda).getByRole("button", { name: "Remover foto" })).toBeInTheDocument();
    expect(within(segunda).getByRole("link", { name: "Voltar" })).toHaveAttribute(
      "href",
      "/admin/vitrine/m1#fotos",
    );
  });

  it("shows the refused description next to its photo", async () => {
    mostrar();
    const [primeira, segunda] = screen.getAllByRole("listitem");
    const campo = within(segunda).getByRole("textbox");
    await userEvent.clear(campo);
    await userEvent.type(campo, "Em promoção");
    await userEvent.click(within(segunda).getByRole("button"));
    expect(await within(segunda).findByText("promoção", { selector: "mark" })).toBeInTheDocument();
    expect(within(segunda).getByRole("textbox")).toHaveValue("Em promoção");
    expect(within(primeira).queryByRole("alert")).toBeNull();
    expect(gravar).not.toHaveBeenCalled();
  });
});
