import { render, screen, within } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import Leads from "@/app/admin/(painel)/leads/page";
import { contarNovosDaSemana, type Lead, listarLeads } from "@/lib/admin/leads/leitura";
import { ListaLeads } from "./lista-leads";

vi.mock("server-only", () => ({}));
vi.mock("@/lib/admin/equipe", () => ({
  exigirEquipe: async () => ({ userId: "u1", nome: "Luciana", papel: "recepcao" }),
}));
vi.mock("@/lib/admin/leads/leitura", () => ({
  listarLeads: vi.fn(),
  contarNovosDaSemana: vi.fn(),
}));

const lead = (extra: Partial<Lead> = {}): Lead => ({
  id: "l1",
  nome: "Maria Alves",
  whatsapp: "67991271234",
  modelo: "Beltone Serene",
  origem: "Instagram",
  // Em UTC já é dia 23; em Campo Grande ainda é dia 22.
  quando: "2026-12-23T01:41:00+00:00",
  status: "novo",
  ...extra,
});
const mostrar = (linhas: Lead[], { novos = 0, total = linhas.length, pagina = 1 } = {}) =>
  render(<ListaLeads lista={{ linhas, total, pagina }} novos={novos} />);

describe("ListaLeads", () => {
  it("shows every field and the five statuses", () => {
    mostrar([
      lead(),
      lead({ id: "l2", status: "em_contato" }),
      lead({ id: "l3", status: "avaliacao_agendada" }),
      lead({ id: "l4", status: "adaptado" }),
      lead({ id: "l5", status: "perdido" }),
    ]);
    const linhas = screen.getAllByRole("row").slice(1);
    for (const texto of [
      "Maria Alves",
      "(67) 9····-1234",
      "Beltone Serene",
      "Instagram",
      "22/12/2026 21:41",
    ])
      expect(within(linhas[0]).getByText(texto)).toBeInTheDocument();
    ["Novo", "Em contato", "Avaliação agendada", "Adaptado", "Perdido"].forEach((status, i) =>
      expect(within(linhas[i]).getByText(status)).toBeInTheDocument(),
    );
    expect(document.body.textContent).not.toContain("67991271234");
  });

  it("shows sem modelo", () => {
    mostrar([lead({ modelo: null })]);
    expect(screen.getByText("Sem modelo")).toBeInTheDocument();
  });

  it("writes one and many of the week", () => {
    for (const [novos, texto] of [
      [0, "0 novos esta semana"],
      [1, "1 novo esta semana"],
      [3, "3 novos esta semana"],
    ] as const) {
      const { unmount } = mostrar([lead()], { novos });
      expect(screen.getByText(texto)).toBeInTheDocument();
      unmount();
    }
  });

  it("opens the conversation in another tab", () => {
    mostrar([lead()]);
    const link = screen.getByRole("link", { name: "WhatsApp de Maria Alves" });
    expect(link).toHaveAttribute("href", "https://wa.me/5567991271234");
    expect(link).toHaveAttribute("target", "_blank");
    expect(link).toHaveTextContent("WhatsApp");
  });

  it("shows anteriores and proximos only when there is a page", () => {
    const links = () =>
      ["Anteriores", "Próximos"].map(
        (name) => screen.queryByRole("link", { name })?.getAttribute("href") ?? null,
      );
    for (const [total, pagina, esperado] of [
      [50, 1, [null, null]],
      [51, 1, [null, "/admin/leads?pagina=2"]],
      [51, 2, ["/admin/leads", null]],
      [101, 2, ["/admin/leads", "/admin/leads?pagina=3"]],
    ] as const) {
      const { unmount } = mostrar([lead()], { total, pagina });
      expect(links()).toEqual(esperado);
      unmount();
    }
  });

  it("shows the empty message", () => {
    mostrar([]);
    expect(screen.getByText("Nenhum lead por enquanto.")).toBeInTheDocument();
    expect(screen.queryByRole("table")).toBeNull();
  });
});

describe("Leads", () => {
  beforeEach(() => {
    vi.mocked(listarLeads).mockResolvedValue({ linhas: [lead()], total: 1, pagina: 1 });
    vi.mocked(contarNovosDaSemana).mockResolvedValue(1);
  });

  it("opens the page of the address", async () => {
    render(await Leads({ searchParams: Promise.resolve({ pagina: "2" }) }));
    expect(listarLeads).toHaveBeenCalledWith(2);
    expect(screen.getByText("Maria Alves")).toBeInTheDocument();
  });

  it("shows the notice when the database is out", async () => {
    vi.mocked(listarLeads).mockRejectedValue(new Error("banco fora"));
    vi.spyOn(console, "error").mockImplementation(() => {});
    render(await Leads({ searchParams: Promise.resolve({}) }));
    expect(screen.getByRole("alert")).toHaveTextContent(
      "Não foi possível carregar. Tente de novo.",
    );
    expect(screen.queryByText("Nenhum lead por enquanto.")).toBeNull();
  });
});
