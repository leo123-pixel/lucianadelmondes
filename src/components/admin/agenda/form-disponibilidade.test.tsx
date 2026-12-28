import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import {
  type EstadoDisponibilidade,
  estadoInicial,
  type Regras,
  salvarDisponibilidade,
} from "@/lib/admin/agenda/disponibilidade";
import { FormDisponibilidade } from "./form-disponibilidade";

const REGRAS: Regras = {
  faixas: [
    { dia: 1, inicio: "08:00", fim: "12:00" },
    { dia: 2, inicio: "08:00", fim: "12:00" },
    { dia: 2, inicio: "13:30", fim: "18:00" },
  ],
  antecedencia: 12,
  prazo: 24,
  passo: 30,
};

/** O formulário com a ação de verdade; só a gravação no banco é simulada. */
function abrir(regras = REGRAS) {
  const gravar = vi.fn<(r: Regras) => Promise<void>>(async () => {});
  const acao = async (anterior: EstadoDisponibilidade, dados: FormData) =>
    (await salvarDisponibilidade(dados, anterior.versao, { gravar })) ?? anterior;
  render(<FormDisponibilidade acao={acao} inicial={estadoInicial(regras)} />);
  return { gravar };
}

const dia = (nome: string) => within(screen.getByRole("group", { name: nome }));
const faixas = (nome: string) =>
  dia(nome)
    .queryAllByRole("group")
    .map((g) =>
      [within(g).getByLabelText("Início"), within(g).getByLabelText("Fim")]
        .map((c) => (c as HTMLInputElement).value)
        .join("-"),
    );
const salvar = () =>
  userEvent.click(screen.getByRole("button", { name: "Salvar disponibilidade" }));
async function escrever(campo: HTMLElement, valor: string) {
  await userEvent.clear(campo);
  if (valor) await userEvent.type(campo, valor);
}
const horario = (nome: string, faixa: number, campo: "Início" | "Fim") =>
  within(dia(nome).getAllByRole("group")[faixa]).getByLabelText(campo);

describe("FormDisponibilidade", () => {
  it("shows monday to sunday with the saved values", () => {
    abrir();
    expect(
      screen
        .getAllByRole("group")
        .map((g) => g.querySelector(":scope > legend")?.textContent)
        .filter(Boolean),
    ).toEqual(["Segunda", "Terça", "Quarta", "Quinta", "Sexta", "Sábado", "Domingo"]);
    expect(faixas("Segunda")).toEqual(["08:00-12:00"]);
    expect(faixas("Terça")).toEqual(["08:00-12:00", "13:30-18:00"]);
    expect(faixas("Domingo")).toEqual([]);
    expect(screen.getByLabelText("Antecedência mínima (horas)")).toHaveValue(12);
    expect(screen.getByLabelText("Reagendar até (horas antes)")).toHaveValue(24);
    expect(screen.getByLabelText("Intervalo entre horários")).toHaveValue("30");
  });

  it("adds a range to the chosen day", async () => {
    const { gravar } = abrir();
    await escrever(horario("Terça", 0, "Fim"), "11:00");
    await userEvent.click(dia("Terça").getByRole("button", { name: "Adicionar faixa em terça" }));
    // O que já tinha sido digitado fica, e o foco vai para a faixa nova.
    expect(faixas("Terça")).toEqual(["08:00-11:00", "13:30-18:00", "-"]);
    expect(faixas("Segunda")).toEqual(["08:00-12:00"]);
    expect(horario("Terça", 2, "Início")).toHaveFocus();
    expect(gravar).not.toHaveBeenCalled();
  });

  it("removes only the chosen range", async () => {
    const { gravar } = abrir();
    await userEvent.click(screen.getByRole("button", { name: "Remover faixa 1 de terça" }));
    expect(faixas("Terça")).toEqual(["13:30-18:00"]);
    expect(faixas("Segunda")).toEqual(["08:00-12:00"]);
    expect(gravar).not.toHaveBeenCalled();
    await salvar();
    await waitFor(() => expect(gravar).toHaveBeenCalledTimes(1));
    expect(gravar.mock.calls[0][0].faixas).toEqual([
      { dia: 1, inicio: "08:00", fim: "12:00" },
      { dia: 2, inicio: "13:30", fim: "18:00" },
    ]);
  });

  it("shows the end before start error next to the range", async () => {
    const { gravar } = abrir();
    await escrever(horario("Terça", 1, "Fim"), "13:30");
    await salvar();
    await waitFor(() => expect(horario("Terça", 1, "Fim")).toBeInvalid());
    expect(horario("Terça", 1, "Fim")).toHaveAccessibleDescription(
      /O fim precisa ser depois do início\./,
    );
    expect(horario("Terça", 1, "Fim")).toHaveFocus();
    expect(horario("Terça", 0, "Fim")).toBeValid();
    expect(faixas("Terça")[1]).toBe("13:30-13:30");
    expect(gravar).not.toHaveBeenCalled();
  });

  it("shows the overlap error next to the day", async () => {
    const { gravar } = abrir();
    await escrever(horario("Terça", 1, "Início"), "11:30");
    await salvar();
    // O dia é procurado a cada tentativa: a resposta desenha os campos de novo.
    await waitFor(() =>
      expect(dia("Terça").getByRole("alert")).toHaveTextContent("As faixas de terça se sobrepõem."),
    );
    expect(dia("Segunda").queryByRole("alert")).toBeNull();
    expect(gravar).not.toHaveBeenCalled();
  });

  it("refuses anything but whole numbers from 0 to 168", async () => {
    const { gravar } = abrir();
    await escrever(screen.getByLabelText("Antecedência mínima (horas)"), "169");
    await escrever(screen.getByLabelText("Reagendar até (horas antes)"), "1.5");
    await salvar();
    for (const campo of ["Antecedência mínima (horas)", "Reagendar até (horas antes)"])
      await waitFor(() =>
        expect(screen.getByLabelText(campo)).toHaveAccessibleDescription(
          /Use um número de 0 a 168\./,
        ),
      );
    expect(gravar).not.toHaveBeenCalled();
    await escrever(screen.getByLabelText("Antecedência mínima (horas)"), "0");
    await escrever(screen.getByLabelText("Reagendar até (horas antes)"), "168");
    await salvar();
    await waitFor(() => expect(gravar).toHaveBeenCalledTimes(1));
    expect(gravar.mock.calls[0][0]).toMatchObject({ antecedencia: 0, prazo: 168 });
  });

  it("offers only the five steps", () => {
    abrir();
    const opcoes = within(screen.getByLabelText("Intervalo entre horários")).getAllByRole("option");
    expect(opcoes.map((o) => o.textContent)).toEqual([
      "15 minutos",
      "20 minutos",
      "30 minutos",
      "45 minutos",
      "60 minutos",
    ]);
  });
});

describe("salvarDisponibilidade", () => {
  const enviado = (intencao = "") => {
    const dados = new FormData();
    dados.set("inicio-1", "08:00");
    dados.set("fim-1", "12:00");
    dados.set("antecedencia", "6");
    dados.set("prazo", "48");
    dados.set("passo", "45");
    if (intencao) dados.set("intencao", intencao);
    return dados;
  };

  it("with the database down says it could not save", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    const estado = await salvarDisponibilidade(enviado(), 3, {
      gravar: async () => {
        throw new Error("banco fora");
      },
    });
    expect(estado).toMatchObject({
      versao: 4,
      falha: "Não foi possível salvar. Tente de novo.",
      valores: { antecedencia: "6", prazo: "48", passo: "45" },
    });
    expect(estado?.valores.faixas[1]).toEqual([{ inicio: "08:00", fim: "12:00" }]);
  });

  it("adds a range without saving when javascript is off", async () => {
    const gravar = vi.fn();
    const estado = await salvarDisponibilidade(enviado("adicionar-1"), 0, { gravar });
    expect(estado?.valores.faixas[1]).toHaveLength(2);
    expect(estado?.erros).toBeNull();
    expect(gravar).not.toHaveBeenCalled();
  });
});
