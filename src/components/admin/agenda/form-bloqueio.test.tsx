import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import {
  type Bloqueio,
  bloqueioEmBranco,
  type EstadoBloqueio,
  lerBloqueio,
  salvarBloqueio,
} from "@/lib/admin/agenda/bloqueios";
import { FormBloqueio } from "./form-bloqueio";

const AGORA = new Date("2026-12-22T15:00:00Z");

/** O formulário com a ação de verdade; só a gravação no banco é simulada. */
function abrir() {
  const inserir = vi.fn<(b: Bloqueio) => Promise<boolean>>(async () => true);
  const acao = async (anterior: EstadoBloqueio, dados: FormData) => {
    const r = await salvarBloqueio(lerBloqueio(dados), anterior.versao, {
      inserir,
      ler: async () => null,
      novoId: () => "outro",
      agora: () => AGORA,
    });
    return "salvo" in r ? anterior : r;
  };
  render(<FormBloqueio acao={acao} inicial={bloqueioEmBranco("b1")} />);
  return { inserir };
}
const preencher = (campo: string, valor: string) =>
  fireEvent.change(screen.getByLabelText(campo), { target: { value: valor } });
const salvar = () => userEvent.click(screen.getByRole("button", { name: "Salvar bloqueio" }));
const erroDe = (campo: string, texto: RegExp) =>
  waitFor(() => expect(screen.getByLabelText(campo)).toHaveAccessibleDescription(texto));

describe("FormBloqueio", () => {
  it("shows the end before start error", async () => {
    const { inserir } = abrir();
    preencher("Data inicial", "2026-12-26");
    preencher("Data final", "2026-12-24");
    await salvar();
    await erroDe("Data final", /O fim precisa ser depois do início\./);
    expect(screen.getByLabelText("Data inicial")).toHaveValue("2026-12-26");

    await userEvent.click(screen.getByLabelText("Algumas horas"));
    preencher("Data", "2026-12-23");
    preencher("Início", "15:00");
    preencher("Fim", "14:00");
    await salvar();
    await erroDe("Fim", /O fim precisa ser depois do início\./);
    expect(screen.getByLabelText("Algumas horas")).toBeChecked();
    expect(inserir).not.toHaveBeenCalled();
  });

  it("refuses a block that already ended", async () => {
    const { inserir } = abrir();
    preencher("Data inicial", "2026-12-21");
    preencher("Data final", "2026-12-21");
    await salvar();
    await erroDe("Data final", /O bloqueio precisa terminar no futuro\./);
    expect(inserir).not.toHaveBeenCalled();
  });

  it("refuses 201 characters and accepts 200", async () => {
    const { inserir } = abrir();
    const motivo = "Motivo (opcional, só a equipe vê)";
    preencher("Data inicial", "2026-12-24");
    preencher(motivo, "a".repeat(201));
    await salvar();
    await erroDe(motivo, /Use até 200 caracteres\./);
    expect(inserir).not.toHaveBeenCalled();
    preencher(motivo, "a".repeat(200));
    await salvar();
    await waitFor(() => expect(inserir).toHaveBeenCalledTimes(1));
    expect(inserir.mock.calls[0][0].motivo).toHaveLength(200);
  });
});
