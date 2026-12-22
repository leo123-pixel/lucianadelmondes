import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { modeloVazio, type ValoresModelo } from "@/lib/admin/vitrine/modelo";
import { estadoInicial, type EstadoModelo, salvarModelo } from "@/lib/admin/vitrine/salvar-modelo";
import { FormModelo } from "./form-modelo";

const ID = "11111111-1111-4111-8111-111111111111";
const APP = { id: "22222222-2222-4222-8222-222222222222", nome: "App de teste" };
/** O formulário com a conferência de verdade; o banco fica de fora. */
const abrir = (
  valores: Partial<ValoresModelo> = {},
  acao: (e: EstadoModelo, d: FormData) => Promise<EstadoModelo> = async (e, d) => {
    const resultado = await salvarModelo(d, e.rodada, {
      gravar: async () => "criado",
      ler: async () => null,
      novoId: () => ID,
    });
    if ("salvo" in resultado) throw new Error("este teste não grava");
    return resultado;
  },
) =>
  render(
    <FormModelo
      acao={acao}
      inicial={estadoInicial({ ...modeloVazio(ID), ...valores })}
      vez=""
      apps={[APP]}
    />,
  );
const salvar = () => userEvent.click(screen.getByRole("button", { name: "Salvar modelo" }));

describe("FormModelo", () => {
  it("has every field and none for price", () => {
    const { container } = abrir();
    for (const nome of [
      "Nome",
      "Rótulo",
      "Resumo",
      "Descrição",
      "Para quem é indicado",
      "Nível de tecnologia",
      "Recursos",
      "Cores",
    ])
      expect(screen.getByRole("textbox", { name: nome })).toBeInTheDocument();
    for (const nome of ["Grau de perda", "Estilos", "Conexão", "Apps compatíveis"])
      expect(screen.getByRole("group", { name: nome })).toBeInTheDocument();
    for (const nome of ["Recarregável", "Discreto", "App de teste", "Leve", "Bluetooth"])
      expect(screen.getByRole("checkbox", { name: nome })).toBeInTheDocument();
    expect(container.textContent).not.toMatch(/pre[çc]o|valor|R\$/i);
    expect([...new FormData(container.querySelector("form")!).keys()].sort()).toEqual(
      [
        ...["cores", "descricao", "id", "indicacao", "nivel", "nome"],
        ...["recursos", "resumo", "rotulo", "versao"],
      ].sort(),
    );
  });

  it("shows the required message and keeps the text", async () => {
    abrir({ rotulo: "Discreto", graus: ["leve"] });
    await userEvent.type(screen.getByRole("textbox", { name: "Resumo" }), "Um resumo.");
    await salvar();
    const nome = await screen.findByRole("textbox", { name: "Nome", description: /Preencha/ });
    expect(nome).toHaveAccessibleDescription("Atenção: Preencha este campo.");
    await vi.waitFor(() => expect(nome).toHaveFocus());
    expect(screen.getByRole("textbox", { name: "Resumo" })).toHaveValue("Um resumo.");
    expect(screen.getByRole("textbox", { name: "Rótulo" })).toHaveValue("Discreto");
    expect(screen.getByRole("checkbox", { name: "Leve" })).toBeChecked();
  });

  it("shows the limit next to the field", async () => {
    abrir({ nome: "a".repeat(81), resumo: "Um resumo." });
    await salvar();
    expect(
      await screen.findByRole("textbox", { name: "Nome", description: /Use até/ }),
    ).toHaveAccessibleDescription("Atenção: Use até 80 caracteres. Agora são 81.");
  });

  it("highlights the forbidden term and keeps the text", async () => {
    abrir({ nome: "Beltone Teste", resumo: "Faça um teste grátis hoje" });
    await salvar();
    const resumo = await screen.findByRole("textbox", { name: "Resumo", description: /termo/ });
    expect(resumo).toHaveValue("Faça um teste grátis hoje");
    expect(resumo).toHaveAccessibleDescription(
      /Este termo não pode aparecer no site\. Troque para salvar\./,
    );
    const marca = screen.getByText("teste grátis", { selector: "mark" });
    expect(marca.parentElement).toHaveTextContent("Faça um teste grátis hoje");
  });

  it("shows the save failure and keeps the text", async () => {
    const acao = vi.fn(async (e: EstadoModelo, d: FormData) => ({
      ...e,
      rodada: e.rodada + 1,
      valores: { ...e.valores, nome: String(d.get("nome")) },
      falha: "Não foi possível salvar. Tente de novo.",
    }));
    abrir({}, acao);
    await userEvent.type(screen.getByRole("textbox", { name: "Nome" }), "Beltone Teste");
    await salvar();
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Não foi possível salvar. Tente de novo.",
    );
    expect(screen.getByRole("textbox", { name: "Nome" })).toHaveValue("Beltone Teste");
  });

  it("opens again only after a saving", async () => {
    const form = (resumo: string, versao: string, vez: string) => (
      <FormModelo
        acao={vi.fn()}
        inicial={estadoInicial({ ...modeloVazio(ID), resumo }, versao)}
        vez={vez}
        apps={[]}
      />
    );
    const { container, rerender } = render(form("Antigo.", "v1", ""));
    const resumo = () => screen.getByRole("textbox", { name: "Resumo" });
    const versao = () => container.querySelector('[name="versao"]');
    await userEvent.type(resumo(), " Digitado.");
    // Outra janela gravou e a página foi lida de novo: a versão aberta continua a mesma.
    rerender(form("De outra janela.", "v2", ""));
    expect(resumo()).toHaveValue("Antigo. Digitado.");
    expect(versao()).toHaveValue("v1");
    rerender(form("Salvo.", "v3", "x"));
    expect(resumo()).toHaveValue("Salvo.");
    expect(versao()).toHaveValue("v3");
    // Uma foto enviada tira o valor do endereço, e o texto digitado fica.
    await userEvent.type(resumo(), " Digitado.");
    rerender(form("Salvo.", "v3", ""));
    expect(resumo()).toHaveValue("Salvo. Digitado.");
  });
});
