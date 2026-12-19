import { describe, expect, it, vi } from "vitest";
import {
  type DepsAcesso,
  type EstadoLogin,
  entrar,
  MENSAGENS,
  mensagemDoMotivo,
  sair,
} from "./acesso";
import { lerSessao } from "./sessao";

const SEGREDO = "s".repeat(32);
const AGORA = new Date("2026-12-19T15:00:00Z");
const IDLE: EstadoLogin = { status: "idle" };

class Redirecionou extends Error {
  constructor(readonly destino: string) {
    super(destino);
  }
}

type Conta = { id: string; email: string; senha: string; perfil: boolean };

/**
 * Supabase simulado: contas do Auth, perfis e a contagem de erros por chave. `foraDoAr`
 * derruba o Auth; `bancoFora`, a contagem.
 */
function supabaseSimulado(
  contas: Conta[],
  opcoes: { foraDoAr?: boolean; bancoFora?: boolean } = {},
) {
  const contagem = new Map<string, number>();
  const estado = { sessaoDoAuth: null as string | null, cookie: null as string | null };
  const deps: DepsAcesso = {
    async contarErros(chave) {
      if (opcoes.bancoFora) throw new Error("banco fora");
      return contagem.get(chave) ?? 0;
    },
    async contarErro(chave) {
      if (opcoes.bancoFora) throw new Error("banco fora");
      contagem.set(chave, (contagem.get(chave) ?? 0) + 1);
    },
    async entrarNoAuth(email, senha) {
      if (opcoes.foraDoAr) return { ok: false, motivo: "indisponivel" };
      const conta = contas.find((c) => c.email === email && c.senha === senha);
      if (!conta) return { ok: false, motivo: "credenciais" };
      estado.sessaoDoAuth = conta.id;
      return { ok: true, userId: conta.id };
    },
    async perfil(userId) {
      const conta = contas.find((c) => c.id === userId);
      return conta?.perfil ? { full_name: "Luciana Delmondes" } : null;
    },
    async sair() {
      estado.sessaoDoAuth = null;
    },
    async gravarSessao(valor) {
      estado.cookie = valor;
    },
    async apagarSessao() {
      estado.cookie = null;
    },
    agora: () => AGORA,
    segredo: SEGREDO,
    redirecionar: (destino) => {
      throw new Redirecionou(destino);
    },
  };
  return { deps, estado, contagem };
}

const LUCIANA: Conta = {
  id: "u1",
  email: "luciana@teste.local",
  senha: "senha-certa-123",
  perfil: true,
};

function formulario(campos: Record<string, string>) {
  const dados = new FormData();
  for (const [k, v] of Object.entries(campos)) dados.set(k, v);
  return dados;
}

/** Envia o login e devolve o estado ou o destino do redirecionamento. */
async function enviar(deps: DepsAcesso, campos: Record<string, string>) {
  try {
    return { estado: await entrar(IDLE, formulario(campos), deps), destino: null };
  } catch (e) {
    if (e instanceof Redirecionou) return { estado: null, destino: e.destino };
    throw e;
  }
}

describe("entrar", () => {
  it("with the right password goes to voltar or to the agenda", async () => {
    const sb = supabaseSimulado([LUCIANA]);
    const comVoltar = await enviar(sb.deps, {
      email: "Luciana@Teste.local",
      senha: LUCIANA.senha,
      voltar: "/admin/leads?pagina=2",
    });
    expect(comVoltar.destino).toBe("/admin/leads?pagina=2");
    expect(sb.estado.sessaoDoAuth).toBe("u1");
    // O cookie do prazo nasce com o login.
    expect(lerSessao(sb.estado.cookie ?? undefined, AGORA, SEGREDO).estado).toBe("ok");

    const semVoltar = await enviar(sb.deps, { email: LUCIANA.email, senha: LUCIANA.senha });
    expect(semVoltar.destino).toBe("/admin/agenda");
  });

  it("with a wrong email or password shows one message and keeps the email", async () => {
    const sb = supabaseSimulado([LUCIANA]);
    const senhaErrada = await enviar(sb.deps, { email: LUCIANA.email, senha: "outra-senha" });
    const emailErrado = await enviar(sb.deps, {
      email: "ninguem@teste.local",
      senha: LUCIANA.senha,
    });
    expect(senhaErrada.estado).toEqual({
      status: "erro",
      mensagem: "E-mail ou senha incorretos.",
      email: LUCIANA.email,
    });
    expect(emailErrado.estado).toEqual({
      status: "erro",
      mensagem: "E-mail ou senha incorretos.",
      email: "ninguem@teste.local",
    });
    expect(sb.estado.sessaoDoAuth).toBeNull();
    expect(sb.estado.cookie).toBeNull();
  });

  it("refuses the email after five wrong passwords even with the right one", async () => {
    const sb = supabaseSimulado([LUCIANA]);
    for (let i = 0; i < 5; i++) {
      const r = await enviar(sb.deps, { email: LUCIANA.email, senha: `errada-${i}` });
      expect(r.estado).toMatchObject({ mensagem: MENSAGENS.incorretos });
    }
    // A sexta tentativa, com a senha certa, é recusada.
    const sexta = await enviar(sb.deps, {
      email: LUCIANA.email.toUpperCase(),
      senha: LUCIANA.senha,
    });
    expect(sexta.estado).toEqual({
      status: "erro",
      mensagem: "Muitas tentativas. Tente de novo em 15 minutos.",
      email: LUCIANA.email.toUpperCase(),
    });
    expect(sb.estado.sessaoDoAuth).toBeNull();
    expect(sb.estado.cookie).toBeNull();
    // Outro e-mail não é afetado.
    const outra = supabaseSimulado([LUCIANA]);
    outra.contagem.set("login:outra@teste.local", 5);
    expect((await enviar(outra.deps, { email: LUCIANA.email, senha: LUCIANA.senha })).destino).toBe(
      "/admin/agenda",
    );
  });

  it("does not count a right password", async () => {
    const sb = supabaseSimulado([LUCIANA]);
    for (let i = 0; i < 6; i++) {
      expect((await enviar(sb.deps, { email: LUCIANA.email, senha: LUCIANA.senha })).destino).toBe(
        "/admin/agenda",
      );
    }
    expect(sb.contagem.get("login:luciana@teste.local") ?? 0).toBe(0);
  });

  it("signs out an account without a profile", async () => {
    const semPerfil: Conta = { ...LUCIANA, id: "u2", email: "sem@teste.local", perfil: false };
    const sb = supabaseSimulado([semPerfil]);
    const r = await enviar(sb.deps, { email: semPerfil.email, senha: semPerfil.senha });
    expect(r.estado).toEqual({
      status: "erro",
      mensagem: "Esta conta não tem acesso ao painel.",
      email: semPerfil.email,
    });
    expect(sb.estado.sessaoDoAuth).toBeNull();
    expect(sb.estado.cookie).toBeNull();
  });

  it("ignores a voltar outside admin", async () => {
    const sb = supabaseSimulado([LUCIANA]);
    for (const voltar of [
      "https://golpe.example/admin/agenda",
      "//golpe.example/admin/agenda",
      "/blog",
      "/admin/../contato",
      "/admin",
      "/administrador",
    ]) {
      const r = await enviar(sb.deps, { email: LUCIANA.email, senha: LUCIANA.senha, voltar });
      expect(r.destino, voltar).toBe("/admin/agenda");
    }
  });

  it("with the auth down shows the unavailable message and counts nothing", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    const sb = supabaseSimulado([LUCIANA], { foraDoAr: true });
    const r = await enviar(sb.deps, { email: LUCIANA.email, senha: "qualquer" });
    expect(r.estado).toEqual({
      status: "erro",
      mensagem: "Não conseguimos entrar agora. Tente de novo em alguns minutos.",
      email: LUCIANA.email,
    });
    expect(sb.contagem.size).toBe(0);
    // Banco fora: o mesmo aviso, sem tentar.
    const banco = supabaseSimulado([LUCIANA], { bancoFora: true });
    const r2 = await enviar(banco.deps, { email: LUCIANA.email, senha: LUCIANA.senha });
    expect(r2.estado).toMatchObject({ mensagem: MENSAGENS.indisponivel });
    expect(banco.estado.sessaoDoAuth).toBeNull();
    vi.restoreAllMocks();
  });
});

describe("sair", () => {
  it("ends the session and goes to the login with the message", async () => {
    const sb = supabaseSimulado([LUCIANA]);
    await enviar(sb.deps, { email: LUCIANA.email, senha: LUCIANA.senha });
    expect(sb.estado.sessaoDoAuth).toBe("u1");
    const erro = await sair(sb.deps).catch((e: unknown) => e);
    expect((erro as Redirecionou).destino).toBe("/admin/login?motivo=saiu");
    expect(sb.estado.sessaoDoAuth).toBeNull();
    expect(sb.estado.cookie).toBeNull();
    expect(mensagemDoMotivo("saiu")).toBe("Você saiu do painel.");
    expect(mensagemDoMotivo("expirou")).toBe("Sua sessão expirou. Entre de novo.");
  });
});
