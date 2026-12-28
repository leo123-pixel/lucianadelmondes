import { render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import type { Agendamento } from "@/lib/admin/agenda/leitura";
import { lerFiltros } from "@/lib/admin/agenda/periodo";
import { Filtros } from "./filtros";
import { ListaAgendamentos } from "./lista-agendamentos";

vi.mock("server-only", () => ({}));
vi.mock("@/lib/supabase/server", () => ({ createClient: vi.fn() }));

const ag = (id: string, extra: Partial<Agendamento> = {}): Agendamento => ({
  id,
  inicio: "2025-10-14T14:00:00Z",
  fim: "2025-10-14T14:40:00Z",
  status: "confirmado",
  modalidade: "presencial",
  tipo: "Avaliação auditiva",
  nome: "Maria Alves",
  whatsapp: "67991272015",
  email: null,
  modelo: null,
  origem: null,
  ...extra,
});
const mostrar = (linhas: Agendamento[], total = linhas.length, params = {}) => {
  const filtros = lerFiltros(params);
  return render(
    <ListaAgendamentos lista={{ linhas, total, pagina: filtros.pagina }} filtros={filtros} />,
  );
};

describe("ListaAgendamentos", () => {
  it("shows every field of a row and leaves out a missing model and source", () => {
    mostrar([
      ag("a", {
        modalidade: "teleconsulta",
        status: "pendente",
        modelo: "Beltone Serene",
        origem: "agendar",
      }),
      ag("b", { nome: "José Ramos" }),
    ]);
    const [cheia, simples] = screen.getAllByRole("listitem");
    for (const texto of [
      "Ter 14/10 · 10:00",
      "Maria Alves",
      "Avaliação auditiva · Teleconsulta",
      "Pendente",
      "Modelo de interesse: Beltone Serene",
      "Origem: Página de agendamento",
    ])
      expect(within(cheia).getByText(texto)).toBeInTheDocument();
    expect(within(simples).getByText("Avaliação auditiva · Presencial")).toBeInTheDocument();
    expect(simples).not.toHaveTextContent(/Modelo de interesse|Origem/);
    expect(document.body.innerHTML).not.toContain("991272015");
  });

  it("shows anteriores and proximos only when there is a page", () => {
    const linhas = [ag("a")];
    const { unmount } = mostrar(linhas, 50);
    expect(screen.queryByRole("navigation", { name: "Páginas" })).toBeNull();
    unmount();

    const primeira = mostrar(linhas, 51, { status: "confirmado" });
    expect(screen.queryByRole("link", { name: "Anteriores" })).toBeNull();
    expect(screen.getByRole("link", { name: "Próximos" })).toHaveAttribute(
      "href",
      "/admin/agenda?status=confirmado&pagina=2",
    );
    primeira.unmount();

    mostrar(linhas, 51, { pagina: "2" });
    expect(screen.getByRole("link", { name: "Anteriores" })).toHaveAttribute(
      "href",
      "/admin/agenda",
    );
    expect(screen.queryByRole("link", { name: "Próximos" })).toBeNull();
  });

  it("shows the empty message", () => {
    mostrar([]);
    expect(screen.getByText("Nenhum agendamento neste período.")).toBeInTheDocument();
  });

  it("opens the row keeping the filters", () => {
    mostrar([ag("a")], 1, { periodo: "passados", status: "confirmado" });
    expect(screen.getByRole("link", { name: /Maria Alves/ })).toHaveAttribute(
      "href",
      "/admin/agenda?periodo=passados&status=confirmado&ag=a#atendimento",
    );
  });
});

describe("Filtros", () => {
  it("keeps the other filter and goes back to the first page", () => {
    render(<Filtros filtros={lerFiltros({ periodo: "hoje", status: "faltou", pagina: "3" })} />);
    const periodo = within(screen.getByRole("navigation", { name: "Período" }));
    const status = within(screen.getByRole("navigation", { name: "Status" }));
    expect(periodo.getByRole("link", { name: "Hoje" })).toHaveAttribute("aria-current", "true");
    expect(status.getByRole("link", { name: "Faltou" })).toHaveAttribute("aria-current", "true");
    expect(periodo.getByRole("link", { name: "Passados" })).toHaveAttribute(
      "href",
      "/admin/agenda?periodo=passados&status=faltou",
    );
    expect(status.getByRole("link", { name: "Todos" })).toHaveAttribute(
      "href",
      "/admin/agenda?periodo=hoje",
    );
  });
});
