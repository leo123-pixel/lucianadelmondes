import { render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import type { Agendamento } from "@/lib/admin/agenda/leitura";
import { lerFiltros } from "@/lib/admin/agenda/periodo";
import { AtendimentoSelecionado } from "./atendimento-selecionado";

vi.mock("server-only", () => ({}));
vi.mock("@/lib/supabase/server", () => ({ createClient: vi.fn() }));

const MARIA: Agendamento = {
  id: "11111111-1111-4111-8111-111111111111",
  inicio: "2025-10-14T14:00:00Z",
  fim: "2025-10-14T14:40:00Z",
  status: "confirmado",
  modalidade: "presencial",
  tipo: "Avaliação auditiva",
  nome: "Maria Alves",
  whatsapp: "67991272015",
  email: "maria@teste.local",
  modelo: null,
  origem: null,
};

describe("AtendimentoSelecionado", () => {
  it("shows the fields the actions and the closing sentence", () => {
    render(
      <AtendimentoSelecionado
        agendamento={MARIA}
        filtros={lerFiltros({ status: "confirmado" })}
        alterar={<p>Alterar status</p>}
      />,
    );
    const painel = within(screen.getByRole("region", { name: "Atendimento selecionado" }));
    for (const texto of [
      "Maria Alves",
      "Avaliação auditiva · Presencial",
      "Alterar status",
      "Sem dados clínicos no sistema. Lembrete por e-mail enviado 24 h antes.",
    ])
      expect(painel.getByText(texto)).toBeInTheDocument();
    const dados = painel
      .getAllByRole("term")
      .map((dt) => `${dt.textContent}: ${dt.nextElementSibling?.textContent}`);
    expect(dados).toEqual([
      "Quando: Ter 14/10 · 10:00",
      "WhatsApp: (67) 9 ····-····",
      "Status: Confirmado",
    ]);
    const whatsapp = painel.getByRole("link", { name: "WhatsApp" });
    expect(whatsapp).toHaveAttribute("href", "https://wa.me/5567991272015");
    expect(whatsapp).toHaveAttribute("target", "_blank");
    expect(painel.getByRole("link", { name: "Voltar para a lista" })).toHaveAttribute(
      "href",
      "/admin/agenda?status=confirmado#lista",
    );
    expect(painel.queryByText("Reagendar")).toBeNull();
  });
});
