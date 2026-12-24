import { render, screen, within } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import EditarModelo from "@/app/admin/(painel)/vitrine/[id]/page";
import { lerModeloGravado, type ModeloGravado } from "@/lib/admin/vitrine/leitura";
import { modeloVazio } from "@/lib/admin/vitrine/modelo";

vi.mock("server-only", () => ({}));
vi.mock("@/lib/admin/equipe", () => ({
  exigirEquipe: async () => ({ userId: "u1", nome: "Luciana", papel: "admin" }),
}));
vi.mock("@/lib/admin/vitrine/acoes", () => ({
  salvarModeloAction: vi.fn(),
  mostrarAction: vi.fn(),
  ocultarAction: vi.fn(),
  enviarFotoAction: vi.fn(),
  salvarDescricaoAction: vi.fn(),
  removerFotoAction: vi.fn(),
}));
vi.mock("@/lib/admin/vitrine/leitura", () => ({
  lerModeloGravado: vi.fn(),
  listarApps: async () => [{ id: "a1", nome: "App de teste" }],
}));

const ID = "11111111-1111-4111-8111-111111111111";
const SERENE: ModeloGravado = {
  valores: {
    ...modeloVazio(ID),
    nome: "Beltone Serene",
    resumo: "Um resumo.",
    recursos: "Um\nDois",
    graus: ["leve"],
    recarregavel: true,
    apps: ["a1"],
  },
  versao: "2026-12-22T10:00:00.123456+00:00",
  slug: "beltone-serene",
  ativo: true,
  fotos: [],
};
const abrir = async (busca: Record<string, string> = {}) =>
  render(
    await EditarModelo({
      params: Promise.resolve({ id: ID }),
      searchParams: Promise.resolve(busca),
    }),
  );

describe("EditarModelo", () => {
  beforeEach(() => {
    vi.mocked(lerModeloGravado).mockResolvedValue(SERENE);
  });

  it("fills the form with the saved model", async () => {
    const { container } = await abrir();
    expect(lerModeloGravado).toHaveBeenCalledWith(ID);
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Beltone Serene");
    expect(screen.getByRole("textbox", { name: "Nome" })).toHaveValue("Beltone Serene");
    expect(screen.getByRole("textbox", { name: "Recursos" })).toHaveValue("Um\nDois");
    for (const nome of ["Leve", "Recarregável", "App de teste"])
      expect(screen.getByRole("checkbox", { name: nome })).toBeChecked();
    expect(screen.getByRole("checkbox", { name: "Severa" })).not.toBeChecked();
    expect(container.querySelector('[name="versao"]')).toHaveValue(SERENE.versao);
  });

  it("offers to hide an active model and to show a hidden one", async () => {
    const { unmount } = await abrir();
    expect(screen.getByRole("button", { name: "Ocultar do site" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Mostrar no site" })).toBeNull();
    unmount();
    vi.mocked(lerModeloGravado).mockResolvedValue({ ...SERENE, ativo: false });
    await abrir();
    expect(screen.getByRole("button", { name: "Mostrar no site" })).toBeInTheDocument();
  });

  it("says why a model without photo stays hidden", async () => {
    await abrir({ aviso: "sem-foto" });
    expect(screen.getByRole("alert")).toHaveTextContent(
      "Envie pelo menos uma foto para mostrar o modelo no site.",
    );
  });

  it("says what was saved", async () => {
    for (const [aviso, texto] of [
      ["criado", "Modelo salvo. Agora envie as fotos."],
      ["salvo", "Modelo salvo."],
      ["visivel", "O modelo já aparece no site."],
      ["oculto", "O modelo não aparece mais no site."],
    ]) {
      const { unmount } = await abrir({ aviso });
      expect(screen.getByRole("status")).toHaveTextContent(texto);
      unmount();
    }
    await abrir({ aviso: "constructor" });
    expect(screen.queryByRole("status")).toBeNull();
  });

  it("says what happened to the photos next to them", async () => {
    for (const [fotos, texto] of [
      ["enviada", "Foto enviada."],
      ["descrita", "Descrição salva."],
      ["removida", "Foto removida."],
      [
        "unica",
        "Esta é a única foto do modelo no site. Envie outra foto ou oculte o modelo antes.",
      ],
    ]) {
      const { unmount } = await abrir({ fotos });
      const parte = screen.getByRole("region", { name: "Fotos do modelo" });
      expect(within(parte).getByText(texto)).toBeInTheDocument();
      unmount();
    }
  });

  it("shows not found and the way back", async () => {
    vi.mocked(lerModeloGravado).mockResolvedValue(null);
    await abrir();
    expect(screen.getByText("Modelo não encontrado.")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Voltar para a vitrine" })).toHaveAttribute(
      "href",
      "/admin/vitrine",
    );
    expect(screen.queryByRole("textbox")).toBeNull();
  });

  it("shows the notice when the database is out", async () => {
    vi.mocked(lerModeloGravado).mockRejectedValue(new Error("banco fora"));
    vi.spyOn(console, "error").mockImplementation(() => {});
    await abrir();
    expect(screen.getByRole("alert")).toHaveTextContent(
      "Não foi possível carregar. Tente de novo.",
    );
  });
});
