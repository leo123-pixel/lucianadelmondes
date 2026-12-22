import { beforeEach, describe, expect, it, vi } from "vitest";
import { createClient } from "@/lib/supabase/server";
import { exigirEquipe } from "../equipe";
import { salvarModeloAction } from "./acoes";
import { modeloVazio } from "./modelo";
import { estadoInicial } from "./salvar-modelo";

vi.mock("server-only", () => ({}));
vi.mock("next/cache", () => ({ revalidatePath: vi.fn() }));
vi.mock("next/navigation", () => ({
  redirect: (destino: string) => {
    throw new Error(`redirect ${destino}`);
  },
}));
vi.mock("../equipe", () => ({ exigirEquipe: vi.fn() }));
vi.mock("@/lib/supabase/server", () => ({ createClient: vi.fn() }));

const entrar = (papel: "admin" | "recepcao") =>
  vi.mocked(exigirEquipe).mockResolvedValue({ userId: "u1", nome: "Luciana", papel });

describe("salvarModeloAction", () => {
  beforeEach(() => vi.mocked(createClient).mockReset());

  it("refuses the reception", async () => {
    entrar("recepcao");
    const dados = new FormData();
    dados.set("nome", "Beltone Teste");
    dados.set("resumo", "Um resumo.");
    await expect(salvarModeloAction(estadoInicial(modeloVazio("x")), dados)).rejects.toThrow(
      "redirect /admin/vitrine",
    );
    expect(createClient).not.toHaveBeenCalled();
  });
});
