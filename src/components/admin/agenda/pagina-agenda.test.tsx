import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import Agenda from "@/app/admin/(painel)/agenda/page";
import { type Agendamento, lerAgendamento, listarAgendamentos } from "@/lib/admin/agenda/leitura";

vi.mock("server-only", () => ({}));
vi.mock("@/lib/supabase/server", () => ({ createClient: vi.fn() }));
vi.mock("@/lib/admin/agenda/acoes", () => ({ mudarStatusAction: vi.fn() }));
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

  it("offers the current status and only the valid changes", async () => {
    vi.mocked(lerAgendamento).mockResolvedValue(MARIA);
    await abrir({ ag: MARIA.id });
    const opcoes = [...screen.getByRole("combobox", { name: "Alterar status" }).children];
    expect(opcoes.map((o) => o.textContent)).toEqual([
      "Confirmado",
      "Realizado",
      "Faltou",
      "Cancelado",
    ]);
  });

  it("says that the status was not saved even when the list did not load either", async () => {
    vi.mocked(lerAgendamento).mockResolvedValue(MARIA);
    const { unmount } = await abrir({ ag: MARIA.id, aviso: "erro" });
    expect(screen.getByRole("alert")).toHaveTextContent("Não foi possível salvar. Tente de novo.");
    unmount();

    vi.mocked(listarAgendamentos).mockRejectedValue(new Error("banco fora"));
    vi.spyOn(console, "error").mockImplementation(() => {});
    await abrir({ ag: MARIA.id, aviso: "erro" });
    expect(screen.getAllByRole("alert").map((a) => a.textContent)).toEqual([
      "Não foi possível salvar. Tente de novo.",
      "Não foi possível carregar a agenda. Tente de novo.",
    ]);
  });

  it("says that the cancellation email did not go out", async () => {
    vi.mocked(lerAgendamento).mockResolvedValue({ ...MARIA, status: "cancelado" });
    await abrir({ ag: MARIA.id, aviso: "cancelado-sem-email" });
    expect(
      screen.getByText("Atendimento cancelado. Não conseguimos mandar o e-mail ao paciente agora."),
    ).toBeInTheDocument();
  });

  it("shows the notice of the last change and nothing for an unknown one", async () => {
    vi.mocked(lerAgendamento).mockResolvedValue(MARIA);
    const { unmount } = await abrir({ ag: MARIA.id, aviso: "mudou" });
    expect(screen.getByRole("alert")).toHaveTextContent(
      "Este agendamento mudou enquanto você olhava. Confira o status atual.",
    );
    unmount();
    await abrir({ ag: MARIA.id, aviso: "constructor" });
    expect(screen.queryByRole("status")).toBeNull();
    expect(screen.queryByRole("alert")).toBeNull();
  });
});

describe("AtendimentoSelecionado", () => {
  it("asks before cancelling with name day and time", async () => {
    vi.mocked(lerAgendamento).mockResolvedValue(MARIA);
    await abrir({ ag: MARIA.id, aviso: "confirmar", status: "confirmado" });
    expect(
      screen.getByText(
        "Cancelar o atendimento de Maria Alves em 14/10/2025 às 10:00? O paciente recebe um e-mail avisando.",
      ),
    ).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Cancelar atendimento" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Voltar" })).toHaveAttribute(
      "href",
      `/admin/agenda?status=confirmado&ag=${MARIA.id}#atendimento`,
    );
    expect(screen.queryByRole("combobox")).toBeNull();
  });

  it("does not ask again once it is cancelled", async () => {
    vi.mocked(lerAgendamento).mockResolvedValue({ ...MARIA, status: "cancelado" });
    await abrir({ ag: MARIA.id, aviso: "confirmar" });
    expect(screen.queryByRole("button", { name: "Cancelar atendimento" })).toBeNull();
    expect(screen.getByRole("combobox")).toBeDisabled();
    expect(screen.queryByRole("button", { name: "Salvar status" })).toBeNull();
  });
});
