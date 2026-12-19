import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import {
  type AlterarStatusDeps,
  alterarStatusDoFormulario,
  type EstadoStatus,
  type RespostaMudanca,
} from "@/lib/admin/agenda/alterar-status";
import type { Atendimento } from "@/lib/admin/agenda/apresentacao";
import type { StatusAgendamento } from "@/lib/admin/agenda/periodo";
import { mudancasValidas } from "@/lib/admin/agenda/status";
import { FormStatus } from "./form-status";
import { PainelAtendimento } from "./painel-atendimento";

const ID = "5c0e7a1b-2d3f-4a5b-8c6d-7e8f9a0b1c2d";
// Quinta, 14 de janeiro de 2027, 10:00 em Campo Grande.
const INICIO = "2027-01-14T14:00:00.000Z";
const ANTES = new Date("2027-01-13T12:00:00.000Z");
const DEPOIS = new Date("2027-01-14T15:00:00.000Z");

const atendimento = (over: Partial<Atendimento> = {}): Atendimento => ({
  id: ID,
  startsAt: INICIO,
  nome: "Maria da Silva",
  whatsapp: "(67) 99876-5432",
  tipo: "Avaliação auditiva",
  modalidade: "presencial",
  status: "confirmado",
  modelo: null,
  origem: null,
  ...over,
});

const nada = async (): Promise<EstadoStatus> => ({ status: "idle" });

/** Banco falso que responde como a RPC `change_appointment_status`. */
function banco(inicial: StatusAgendamento, falhar = false) {
  let status = inicial;
  const gravacoes: StatusAgendamento[] = [];
  const emails: string[] = [];
  const deps: AlterarStatusDeps = {
    async mudarStatus(id, de, para): Promise<RespostaMudanca> {
      if (falhar) throw new Error("banco fora");
      if (status === para) return { status: "same" };
      if (status !== de) return { status: "changed", atual: status };
      status = para;
      gravacoes.push(para);
      return { status: "ok" };
    },
    async carregar() {
      return {
        appointmentId: ID,
        name: "Maria da Silva",
        email: "maria@teste.local",
        typeName: "Avaliação auditiva",
        modality: "presencial",
        startsAt: INICIO,
      };
    },
    async avisarCancelamento(aviso) {
      emails.push(aviso.email ?? "");
      return { emailSent: true };
    },
  };
  const acao = (_: EstadoStatus, data: FormData) => alterarStatusDoFormulario(data, deps);
  return { acao, gravacoes, emails, mudar: (s: StatusAgendamento) => (status = s) };
}

const opcoes = () =>
  [...screen.getByRole("combobox", { name: "Alterar status" }).querySelectorAll("option")].map(
    (o) => o.textContent,
  );

describe("PainelAtendimento", () => {
  it("shows name type modality quando whatsapp status and the note", () => {
    render(
      <PainelAtendimento
        atendimento={atendimento({ modalidade: "teleconsulta" })}
        mudancas={mudancasValidas("confirmado", new Date(INICIO), ANTES)}
        acao={nada}
        voltar="/admin/agenda?periodo=7"
      />,
    );
    const painel = screen.getByRole("region", { name: "Atendimento selecionado" });
    const ver = within(painel);
    expect(ver.getByText("Maria da Silva")).toBeInTheDocument();
    expect(painel.querySelector("[data-detalhes]")).toHaveTextContent(
      "Avaliação auditiva · Teleconsulta",
    );
    const linha = (rotulo: string) => ver.getByText(rotulo, { selector: "dt" }).nextElementSibling;
    expect(linha("Quando")).toHaveTextContent("Qui 14/01 · 10:00");
    expect(linha("WhatsApp")).toHaveTextContent("(67) 9 ····-····");
    expect(linha("Status")).toHaveTextContent("Confirmado");
    expect(ver.getByRole("combobox", { name: "Alterar status" })).toBeInTheDocument();
    expect(ver.getByRole("button", { name: "Salvar status" })).toBeInTheDocument();
    expect(
      ver.getByText("Sem dados clínicos no sistema. Lembrete por e-mail enviado 24 h antes."),
    ).toBeInTheDocument();

    // O botão WhatsApp abre a conversa com o número completo em outra aba; a página só
    // mostra o número mascarado.
    const whatsapp = ver.getByRole("link", { name: /^WhatsApp/ });
    expect(whatsapp).toHaveAttribute("href", "https://wa.me/5567998765432");
    expect(whatsapp).toHaveAttribute("target", "_blank");
    expect(whatsapp).toHaveAttribute("rel", expect.stringContaining("noopener"));
    expect(document.body).not.toHaveTextContent(/9876|5432/);

    // "Voltar para a lista" volta com os mesmos filtros, sem o atendimento.
    expect(ver.getByRole("link", { name: /Voltar para a lista/ })).toHaveAttribute(
      "href",
      "/admin/agenda?periodo=7",
    );
  });

  it("without an appointment says agendamento nao encontrado", () => {
    render(
      <PainelAtendimento atendimento={null} mudancas={[]} acao={nada} voltar="/admin/agenda" />,
    );
    const painel = screen.getByRole("region", { name: "Atendimento selecionado" });
    expect(within(painel).getByRole("alert")).toHaveTextContent("Agendamento não encontrado.");
    expect(within(painel).queryByRole("combobox")).toBeNull();
    expect(within(painel).queryByRole("link", { name: /^WhatsApp/ })).toBeNull();
  });
});

describe("FormStatus", () => {
  it("offers only the valid changes", () => {
    const casos: [StatusAgendamento, Date, string[]][] = [
      ["pendente", ANTES, ["Confirmado", "Cancelado"]],
      ["confirmado", ANTES, ["Cancelado"]],
      ["confirmado", DEPOIS, ["Realizado", "Faltou", "Cancelado"]],
      ["realizado", DEPOIS, ["Faltou"]],
      ["faltou", DEPOIS, ["Realizado"]],
    ];
    for (const [status, agora, esperado] of casos) {
      const { unmount } = render(
        <FormStatus
          id={ID}
          status={status}
          mudancas={mudancasValidas(status, new Date(INICIO), agora)}
          acao={nada}
        />,
      );
      expect(opcoes(), status).toEqual(esperado);
      // O status atual vai junto, para o banco recusar se ele mudou em outra janela.
      expect(document.querySelector('input[name="de"]')).toHaveValue(status);
      unmount();
    }
    // Cancelado é final: nada a escolher.
    render(<FormStatus id={ID} status="cancelado" mudancas={[]} acao={nada} />);
    expect(screen.queryByRole("combobox")).toBeNull();
    expect(screen.queryByRole("button", { name: "Salvar status" })).toBeNull();
  });

  it("asks to confirm the cancellation with the name day and time", async () => {
    const user = userEvent.setup();
    const { acao, gravacoes, emails } = banco("confirmado");
    render(<FormStatus id={ID} status="confirmado" mudancas={["cancelado"]} acao={acao} />);

    await user.selectOptions(screen.getByRole("combobox", { name: "Alterar status" }), "cancelado");
    await user.click(screen.getByRole("button", { name: "Salvar status" }));
    const pergunta = await screen.findByRole("alert");
    expect(pergunta).toHaveTextContent(
      "Cancelar o atendimento de Maria da Silva em quinta-feira, 14 de janeiro às 10:00? O paciente recebe um e-mail avisando.",
    );
    expect(screen.getByRole("button", { name: "Cancelar atendimento" })).toBeInTheDocument();
    expect(screen.queryByRole("combobox")).toBeNull();
    // Perguntar não grava nada.
    expect(gravacoes).toEqual([]);

    // "Voltar" fecha a pergunta sem gravar.
    await user.click(screen.getByRole("button", { name: "Voltar" }));
    await screen.findByRole("combobox", { name: "Alterar status" });
    expect(screen.queryByRole("alert")).toBeNull();
    expect(gravacoes).toEqual([]);

    // Confirmar cancela e avisa o paciente.
    await user.selectOptions(screen.getByRole("combobox", { name: "Alterar status" }), "cancelado");
    await user.click(screen.getByRole("button", { name: "Salvar status" }));
    await user.click(await screen.findByRole("button", { name: "Cancelar atendimento" }));
    await waitFor(() =>
      expect(screen.getByRole("status")).toHaveTextContent(
        "Atendimento cancelado. Avisamos o paciente por e-mail.",
      ),
    );
    expect(gravacoes).toEqual(["cancelado"]);
    expect(emails).toEqual(["maria@teste.local"]);
  });

  it("shows the saved message and the refusals in the form", async () => {
    const user = userEvent.setup();
    const certo = banco("pendente");
    const { unmount } = render(
      <FormStatus
        id={ID}
        status="pendente"
        mudancas={["confirmado", "cancelado"]}
        acao={certo.acao}
      />,
    );
    await user.click(screen.getByRole("button", { name: "Salvar status" }));
    expect(await screen.findByRole("status")).toHaveTextContent("Status atualizado.");
    expect(certo.gravacoes).toEqual(["confirmado"]);
    unmount();

    // O status mudou em outra janela: nada é gravado e a frase do spec aparece.
    const outraJanela = banco("pendente");
    outraJanela.mudar("cancelado");
    const segundo = render(
      <FormStatus
        id={ID}
        status="pendente"
        mudancas={["confirmado", "cancelado"]}
        acao={outraJanela.acao}
      />,
    );
    await user.click(screen.getByRole("button", { name: "Salvar status" }));
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Este agendamento mudou enquanto você olhava. Confira o status atual.",
    );
    expect(outraJanela.gravacoes).toEqual([]);
    segundo.unmount();

    // Banco fora.
    const fora = banco("pendente", true);
    render(
      <FormStatus
        id={ID}
        status="pendente"
        mudancas={["confirmado", "cancelado"]}
        acao={fora.acao}
      />,
    );
    await user.click(screen.getByRole("button", { name: "Salvar status" }));
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Não foi possível salvar. Tente de novo.",
    );
  });
});
