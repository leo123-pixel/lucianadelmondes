import { describe, expect, it } from "vitest";
import { type DepsEquipe, exigirEquipe } from "./equipe";
import { criarSessao } from "./sessao";

const SEGREDO = "s".repeat(32);
const AGORA = new Date("2026-12-19T15:00:00Z");

class Redirecionou extends Error {
  constructor(readonly destino: string) {
    super(destino);
  }
}

/** Dependências simuladas; `estado` registra o que aconteceu. */
type Perfil = { full_name: string; role: "admin" } | null;

function montar(opcoes: { cookie?: string; perfil: Perfil }) {
  const estado = { saiu: false, sessaoAberta: true };
  const deps: DepsEquipe = {
    usuario: async () => (estado.sessaoAberta ? { id: "u1" } : null),
    cookieSessao: async () => opcoes.cookie,
    perfil: async () => opcoes.perfil,
    sair: async () => {
      estado.saiu = true;
      estado.sessaoAberta = false;
    },
    agora: () => AGORA,
    segredo: SEGREDO,
    redirecionar: (destino) => {
      throw new Redirecionou(destino);
    },
  };
  return { deps, estado };
}

const PERFIL = { full_name: "Luciana Delmondes", role: "admin" as const };

describe("exigirEquipe", () => {
  it("refuses an action with an expired session", async () => {
    // Última atividade há 2 h 1 min.
    const cookie = criarSessao(new Date(AGORA.getTime() - 121 * 60_000), SEGREDO);
    const { deps, estado } = montar({ cookie, perfil: PERFIL });
    let executou = false;
    async function acao() {
      await exigirEquipe(deps);
      executou = true;
    }
    const erro = await acao().catch((e: unknown) => e);
    expect(erro).toBeInstanceOf(Redirecionou);
    expect((erro as Redirecionou).destino).toBe("/admin/login?motivo=expirou");
    expect(executou).toBe(false);
    expect(estado.saiu).toBe(true);
  });

  it("sends an action to the login with voltar", async () => {
    const vencido = criarSessao(new Date(AGORA.getTime() - 121 * 60_000), SEGREDO);
    const expirou = montar({ cookie: vencido, perfil: PERFIL });
    const erro = await exigirEquipe(expirou.deps, "/admin/agenda?id=1").catch((e: unknown) => e);
    expect((erro as Redirecionou).destino).toBe(
      "/admin/login?voltar=%2Fadmin%2Fagenda%3Fid%3D1&motivo=expirou",
    );
    expect(expirou.estado.saiu).toBe(true);

    // Sem sessão do Auth: o login com `voltar`, sem motivo.
    const semSessao = montar({ perfil: PERFIL });
    semSessao.estado.sessaoAberta = false;
    const semUsuario = await exigirEquipe(semSessao.deps, "/admin/agenda").catch((e: unknown) => e);
    expect((semUsuario as Redirecionou).destino).toBe("/admin/login?voltar=%2Fadmin%2Fagenda");
  });

  it("signs out a session whose profile was removed", async () => {
    const cookie = criarSessao(new Date(AGORA.getTime() - 60_000), SEGREDO);
    const { deps, estado } = montar({ cookie, perfil: null });
    const erro = await exigirEquipe(deps).catch((e: unknown) => e);
    expect((erro as Redirecionou).destino).toBe("/admin/login?motivo=sem-acesso");
    expect(estado.saiu).toBe(true);
    expect(estado.sessaoAberta).toBe(false);
  });

  it("returns the person of a session in time with a profile", async () => {
    const cookie = criarSessao(new Date(AGORA.getTime() - 60_000), SEGREDO);
    const { deps, estado } = montar({ cookie, perfil: PERFIL });
    await expect(exigirEquipe(deps)).resolves.toEqual({
      userId: "u1",
      nome: "Luciana Delmondes",
      papel: "admin",
    });
    expect(estado.saiu).toBe(false);
  });
});
