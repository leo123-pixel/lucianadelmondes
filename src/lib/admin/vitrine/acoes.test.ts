import { beforeEach, describe, expect, it, vi } from "vitest";
import { createClient } from "@/lib/supabase/server";
import { exigirEquipe } from "../equipe";
import {
  enviarFotoAction,
  mostrarAction,
  ocultarAction,
  removerFotoAction,
  salvarDescricaoAction,
  salvarModeloAction,
} from "./acoes";
import { estadoDaFoto } from "./fotos";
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

const acoes: [string, (dados: FormData) => Promise<unknown>][] = [
  ["salvarModeloAction", (d) => salvarModeloAction(estadoInicial(modeloVazio("x")), d)],
  ["mostrarAction", mostrarAction],
  ["ocultarAction", ocultarAction],
  ["enviarFotoAction", (d) => enviarFotoAction(estadoDaFoto("x"), d)],
  [
    "salvarDescricaoAction",
    (d) => salvarDescricaoAction({ rodada: 0, descricao: "", erro: null }, d),
  ],
  ["removerFotoAction", removerFotoAction],
];

describe.each(acoes)("%s", (_nome, acao) => {
  beforeEach(() => vi.mocked(createClient).mockReset());

  it("refuses the reception", async () => {
    entrar("recepcao");
    // Um envio completo: só o papel o impede.
    const dados = new FormData();
    dados.set("nome", "Beltone Teste");
    dados.set("resumo", "Um resumo.");
    dados.set("descricao", "Aparelho na mão.");
    for (const campo of ["id", "modelo", "foto"])
      dados.set(campo, "32000000-0000-4000-8000-000000000001");
    await expect(acao(dados)).rejects.toThrow("redirect /admin/vitrine");
    expect(createClient).not.toHaveBeenCalled();
  });
});
