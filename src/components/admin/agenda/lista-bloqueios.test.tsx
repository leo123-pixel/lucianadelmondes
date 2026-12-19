import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import {
  apagarDoFormulario,
  type BloqueioGravado,
  type EstadoLista,
} from "@/lib/admin/agenda/bloqueios";
import { ListaBloqueios } from "./lista-bloqueios";

const id = (n: number) => `00000000-0000-4000-8000-00000000000${n}`;

// Fora de ordem de propósito: a lista mostra em ordem de início.
const BLOQUEIOS: BloqueioGravado[] = [
  {
    // Sexta e sábado inteiros em Campo Grande (UTC-4).
    id: id(1),
    startsAt: "2027-01-15T04:00:00Z",
    endsAt: "2027-01-17T04:00:00Z",
    reason: "Congresso",
  },
  {
    // Quinta inteira.
    id: id(2),
    startsAt: "2027-01-14T04:00:00Z",
    endsAt: "2027-01-15T04:00:00Z",
    reason: null,
  },
  {
    // Quinta, das 14:00 às 15:00.
    id: id(3),
    startsAt: "2027-01-14T18:00:00Z",
    endsAt: "2027-01-14T19:00:00Z",
    reason: "Médico",
  },
];

/** A ação de verdade sobre um banco falso; `apagados` guarda os ids apagados. */
function acaoFalsa() {
  const apagados: string[] = [];
  const acao = (_: EstadoLista, data: FormData) =>
    apagarDoFormulario(data, {
      async apagar(id) {
        apagados.push(id);
      },
    });
  return { acao, apagados };
}

const ESPERA = { timeout: 5000 };
const itens = () =>
  within(screen.getByRole("list", { name: "Próximos bloqueios" })).getAllByRole("listitem");

describe("ListaBloqueios", () => {
  it("shows period and reason in start order", () => {
    render(<ListaBloqueios bloqueios={BLOQUEIOS} acao={acaoFalsa().acao} />);
    expect(itens().map((li) => li.querySelector("[data-periodo]")?.textContent)).toEqual([
      "quinta-feira, 14 de janeiro (dia inteiro)",
      "quinta-feira, 14 de janeiro, das 14:00 às 15:00",
      "sexta-feira, 15 de janeiro a sábado, 16 de janeiro",
    ]);
    expect(itens().map((li) => li.querySelector("[data-motivo]")?.textContent ?? null)).toEqual([
      null,
      "Médico",
      "Congresso",
    ]);
  });

  it("with no blocks says so", () => {
    render(<ListaBloqueios bloqueios={[]} acao={acaoFalsa().acao} />);
    expect(screen.getByText("Nenhum bloqueio marcado.")).toBeInTheDocument();
  });

  it("asks before apagar with the period", async () => {
    const user = userEvent.setup();
    const { acao, apagados } = acaoFalsa();
    render(<ListaBloqueios bloqueios={BLOQUEIOS} acao={acao} />);

    const congresso = itens()[2]!;
    await user.click(
      within(congresso).getByRole("button", {
        name: "Apagar o bloqueio de sexta-feira, 15 de janeiro a sábado, 16 de janeiro",
      }),
    );
    const pergunta = await within(congresso).findByRole("alert", {}, ESPERA);
    expect(pergunta).toHaveTextContent(
      "Apagar o bloqueio de sexta-feira, 15 de janeiro a sábado, 16 de janeiro? Os horários voltam a aparecer no site.",
    );
    expect(
      within(congresso)
        .getAllByRole("button")
        .map((b) => b.textContent),
    ).toEqual(["Apagar bloqueio", "Voltar"]);
    // Só o bloqueio escolhido pergunta, e nada foi apagado ainda.
    expect(within(itens()[0]!).queryByRole("alert")).toBeNull();
    expect(apagados).toEqual([]);

    // "Voltar" fecha a pergunta sem apagar.
    await user.click(within(congresso).getByRole("button", { name: "Voltar" }));
    await vi.waitFor(() => expect(within(itens()[2]!).queryByRole("alert")).toBeNull(), ESPERA);
    expect(apagados).toEqual([]);

    // "Apagar bloqueio" apaga e diz que apagou.
    await user.click(
      within(itens()[2]!).getByRole("button", { name: /^Apagar o bloqueio de sexta/ }),
    );
    await user.click(
      await within(itens()[2]!).findByRole("button", { name: "Apagar bloqueio" }, ESPERA),
    );
    expect(await screen.findByRole("status", {}, ESPERA)).toHaveTextContent("Bloqueio apagado.");
    expect(apagados).toEqual([id(1)]);
  }, 20_000);
});
