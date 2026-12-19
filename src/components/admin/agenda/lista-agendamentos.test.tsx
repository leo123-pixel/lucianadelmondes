import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import type { Atendimento } from "@/lib/admin/agenda/apresentacao";
import type { Filtros } from "@/lib/admin/agenda/periodo";
import { ListaAgendamentos } from "./lista-agendamentos";

const FILTROS: Filtros = { periodo: "futuros", status: null, pagina: 1, id: null };

const atendimento = (over: Partial<Atendimento> = {}): Atendimento => ({
  id: "11111111-1111-4111-8111-111111111111",
  // 14/10/2025 (terça) às 10:00 em Campo Grande (UTC-4).
  startsAt: "2025-10-14T14:00:00.000Z",
  nome: "Maria Aparecida",
  whatsapp: "67999998888",
  tipo: "Avaliação auditiva",
  modalidade: "presencial",
  status: "confirmado",
  modelo: null,
  origem: null,
  ...over,
});

const linhas = () =>
  within(screen.getByRole("list", { name: "Agendamentos" })).getAllByRole("link");

describe("ListaAgendamentos", () => {
  it("shows day time name type modality status model and source", () => {
    render(
      <ListaAgendamentos
        filtros={FILTROS}
        temAnteriores={false}
        temProximos={false}
        linhas={[
          atendimento(),
          atendimento({
            id: "22222222-2222-4222-8222-222222222222",
            // 23:30 de 14/10 em Campo Grande é 03:30 de 15/10 em UTC: o dia é o local.
            startsAt: "2025-10-15T03:30:00.000Z",
            nome: "José Ribeiro",
            tipo: "Adaptação",
            modalidade: "teleconsulta",
            status: "pendente",
            modelo: "Beltone Serene",
            origem: "landing-avaliacao",
          }),
        ]}
      />,
    );
    const [maria, jose] = linhas();
    expect(maria.querySelector("[data-quando]")).toHaveTextContent("Ter 14/10 · 10:00");
    expect(maria.querySelector("[data-nome]")).toHaveTextContent("Maria Aparecida");
    expect(maria.querySelector("[data-detalhes]")).toHaveTextContent(
      "Avaliação auditiva · Presencial",
    );
    expect(maria.querySelector("[data-status]")).toHaveTextContent("Confirmado");
    // Sem modelo nem origem, a linha não inventa nada.
    expect(maria.querySelector("[data-extra]")).toBeNull();
    expect(maria).not.toHaveTextContent(/Modelo|Origem/);

    expect(jose.querySelector("[data-quando]")).toHaveTextContent("Ter 14/10 · 23:30");
    expect(jose.querySelector("[data-nome]")).toHaveTextContent("José Ribeiro");
    expect(jose.querySelector("[data-detalhes]")).toHaveTextContent("Adaptação · Teleconsulta");
    expect(jose.querySelector("[data-status]")).toHaveTextContent("Pendente");
    expect(jose.querySelector("[data-extra]")).toHaveTextContent(
      "Modelo: Beltone Serene · Origem: landing-avaliacao",
    );
    // A página nunca mostra o WhatsApp na lista.
    expect(document.body).not.toHaveTextContent("99999");

    // Cada linha abre o painel com os mesmos filtros.
    expect(maria).toHaveAttribute("href", "/admin/agenda?id=11111111-1111-4111-8111-111111111111");
  });

  it("marks the chosen row and keeps the filters in its link", () => {
    const filtros: Filtros = {
      periodo: "7",
      status: "pendente",
      pagina: 2,
      id: "11111111-1111-4111-8111-111111111111",
    };
    render(
      <ListaAgendamentos
        filtros={filtros}
        temAnteriores
        temProximos={false}
        linhas={[atendimento(), atendimento({ id: "22222222-2222-4222-8222-222222222222" })]}
      />,
    );
    const [primeira, segunda] = linhas();
    expect(primeira).toHaveAttribute("aria-current", "true");
    expect(segunda).not.toHaveAttribute("aria-current");
    expect(segunda).toHaveAttribute(
      "href",
      "/admin/agenda?periodo=7&status=pendente&pagina=2&id=22222222-2222-4222-8222-222222222222",
    );
  });

  it("links anteriores and proximos with the same filters", () => {
    const filtros: Filtros = { periodo: "30", status: "confirmado", pagina: 2, id: null };
    const { unmount } = render(
      <ListaAgendamentos filtros={filtros} temAnteriores temProximos linhas={[atendimento()]} />,
    );
    const paginas = screen.getByRole("navigation", { name: "Páginas da lista" });
    expect(within(paginas).getByRole("link", { name: "Anteriores" })).toHaveAttribute(
      "href",
      "/admin/agenda?periodo=30&status=confirmado",
    );
    expect(within(paginas).getByRole("link", { name: "Próximos" })).toHaveAttribute(
      "href",
      "/admin/agenda?periodo=30&status=confirmado&pagina=3",
    );
    unmount();

    // Na primeira página não há "Anteriores"; na última, não há "Próximos".
    const primeira = render(
      <ListaAgendamentos
        filtros={{ ...filtros, pagina: 1 }}
        temAnteriores={false}
        temProximos
        linhas={[atendimento()]}
      />,
    );
    expect(screen.queryByRole("link", { name: "Anteriores" })).toBeNull();
    expect(screen.getByRole("link", { name: "Próximos" })).toHaveAttribute(
      "href",
      "/admin/agenda?periodo=30&status=confirmado&pagina=2",
    );
    primeira.unmount();
    render(
      <ListaAgendamentos
        filtros={{ ...filtros, pagina: 3 }}
        temAnteriores
        temProximos={false}
        linhas={[atendimento()]}
      />,
    );
    expect(screen.getByRole("link", { name: "Anteriores" })).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "Próximos" })).toBeNull();
  });

  it("with no rows says nenhum agendamento neste periodo", () => {
    render(
      <ListaAgendamentos filtros={FILTROS} temAnteriores={false} temProximos={false} linhas={[]} />,
    );
    expect(screen.getByText("Nenhum agendamento neste período.")).toBeInTheDocument();
    expect(screen.queryByRole("list", { name: "Agendamentos" })).toBeNull();
    expect(screen.queryByRole("navigation", { name: "Páginas da lista" })).toBeNull();
  });
});
