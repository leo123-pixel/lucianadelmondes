import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import Agenda from "@/app/admin/(painel)/agenda/page";
import { type Agendamento, lerAgendamento, listarAgendamentos } from "@/lib/admin/agenda/leitura";

vi.mock("server-only", () => ({}));
vi.mock("@/lib/supabase/server", () => ({ createClient: vi.fn() }));
vi.mock("@/lib/admin/equipe", () => ({
  exigirEquipe: async () => ({ userId: "u1", nome: "Luciana", papel: "admin" }),
}));
vi.mock("@/lib/admin/agenda/leitura", async (original) => ({
  ...(await original<typeof import("@/lib/admin/agenda/leitura")>()),
  listarAgendamentos: vi.fn(),
  lerAgendamento: vi.fn(),
}));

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
const abrir = async (params: Record<string, string> = {}) =>
  render(await Agenda({ searchParams: Promise.resolve(params) }));

describe("a agenda", () => {
  beforeEach(() => {
    vi.mocked(listarAgendamentos).mockResolvedValue({ linhas: [MARIA], total: 1, pagina: 1 });
  });

  it("leva a bloquear horario", async () => {
    await abrir();
    expect(screen.getByRole("link", { name: "Bloquear horário" })).toHaveAttribute(
      "href",
      "/admin/agenda/bloqueios",
    );
  });

  it("says that the list did not load when the database is down", async () => {
    vi.mocked(listarAgendamentos).mockRejectedValue(new Error("banco fora"));
    vi.spyOn(console, "error").mockImplementation(() => {});
    await abrir();
    expect(screen.getByRole("alert")).toHaveTextContent(
      "Não foi possível carregar a agenda. Tente de novo.",
    );
    expect(screen.queryByText("Nenhum agendamento neste período.")).toBeNull();
  });
});

describe("Agenda", () => {
  beforeEach(() => {
    vi.mocked(listarAgendamentos).mockResolvedValue({ linhas: [MARIA], total: 1, pagina: 1 });
  });

  it("shows not found and the list for a missing appointment", async () => {
    vi.mocked(lerAgendamento).mockResolvedValue(null);
    await abrir({ ag: "22222222-2222-4222-8222-222222222222" });
    expect(screen.getByRole("status")).toHaveTextContent("Agendamento não encontrado.");
    expect(screen.getByRole("link", { name: /Maria Alves/ })).toBeInTheDocument();
    expect(screen.queryByText("Atendimento selecionado")).toBeNull();
  });

  it("opens the chosen appointment beside the list", async () => {
    vi.mocked(lerAgendamento).mockResolvedValue(MARIA);
    await abrir({ ag: MARIA.id });
    expect(screen.getByRole("region", { name: "Atendimento selecionado" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Maria Alves/ })).toHaveAttribute(
      "aria-current",
      "true",
    );
    expect(document.body.textContent).not.toContain("67991272015");
  });
});
