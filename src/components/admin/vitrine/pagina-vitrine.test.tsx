import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import Vitrine from "@/app/admin/(painel)/vitrine/page";
import { exigirEquipe } from "@/lib/admin/equipe";
import { listarModelos } from "@/lib/admin/vitrine/leitura";

vi.mock("server-only", () => ({}));
vi.mock("@/lib/admin/equipe", () => ({ exigirEquipe: vi.fn() }));
vi.mock("@/lib/admin/vitrine/leitura", () => ({ listarModelos: vi.fn() }));

const entrar = (papel: "admin" | "recepcao") =>
  vi.mocked(exigirEquipe).mockResolvedValue({ userId: "u1", nome: "Luciana", papel });

describe("Vitrine", () => {
  beforeEach(() => {
    entrar("admin");
    vi.mocked(listarModelos).mockResolvedValue([]);
  });

  it("offers the new model only to the admin", async () => {
    const { unmount } = render(await Vitrine());
    expect(screen.getByRole("link", { name: "+ Novo modelo" })).toHaveAttribute(
      "href",
      "/admin/vitrine/novo",
    );
    unmount();
    entrar("recepcao");
    render(await Vitrine());
    expect(screen.queryByRole("link")).toBeNull();
  });

  it("shows the notice when the database is out", async () => {
    vi.mocked(listarModelos).mockRejectedValue(new Error("banco fora"));
    vi.spyOn(console, "error").mockImplementation(() => {});
    render(await Vitrine());
    expect(screen.getByRole("alert")).toHaveTextContent(
      "Não foi possível carregar. Tente de novo.",
    );
    expect(screen.queryByText("Nenhum modelo cadastrado.")).toBeNull();
  });
});
