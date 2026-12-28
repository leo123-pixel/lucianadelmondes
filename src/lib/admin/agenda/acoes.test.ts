import { beforeEach, describe, expect, it, vi } from "vitest";
import { exigirEquipe } from "@/lib/admin/equipe";
import { createClient } from "@/lib/supabase/server";
import * as acoes from "./acoes";

vi.mock("server-only", () => ({}));
vi.mock("next/cache", () => ({ revalidatePath: vi.fn() }));
vi.mock("next/navigation", () => ({
  redirect: (destino: string) => {
    throw new Error(`redirect ${destino}`);
  },
}));
vi.mock("@/lib/supabase/server", () => ({ createClient: vi.fn() }));
vi.mock("@/lib/admin/equipe", () => ({ exigirEquipe: vi.fn() }));

describe("acoes da agenda", () => {
  beforeEach(() => {
    vi.mocked(createClient).mockClear();
    // Como o `exigirEquipe` de verdade: encerra e redireciona, sem voltar.
    vi.mocked(exigirEquipe).mockRejectedValue(new Error("redirect /admin/login?motivo=expirou"));
  });

  it("do nothing with an expired session", async () => {
    const chamadas = Object.entries(acoes) as [string, (...a: unknown[]) => Promise<unknown>][];
    expect(chamadas.length).toBeGreaterThan(0);
    for (const [nome, acao] of chamadas) {
      // As ações com estado recebem o estado anterior antes do formulário.
      const argumentos = acao.length === 2 ? [null, new FormData()] : [new FormData()];
      await expect(acao(...argumentos), nome).rejects.toThrow(
        "redirect /admin/login?motivo=expirou",
      );
    }
    expect(createClient).not.toHaveBeenCalled();
  });
});
