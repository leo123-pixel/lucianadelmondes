import { describe, expect, it, vi } from "vitest";
import {
  type DepsAcesso,
  type DepsPedido,
  type DepsTroca,
  type EstadoLogin,
  entrar,
  MENSAGENS,
  mensagemDoMotivo,
  pedirLink,
  sair,
  trocarSenha,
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

  it("keeps the block for 15 minutes from the sixth attempt after the errors leave the window", async () => {
    const sb = supabaseSimulado([LUCIANA]);
    for (let i = 0; i < 5; i++)
      await enviar(sb.deps, { email: LUCIANA.email, senha: `errada-${i}` });
    const sexta = await enviar(sb.deps, { email: LUCIANA.email, senha: "errada-6" });
    expect(sexta.estado).toMatchObject({ mensagem: MENSAGENS.bloqueado });
    // Os 5 erros saem da janela de 15 minutos; a marca do bloqueio, gravada na sexta, não.
    sb.contagem.delete("login:luciana@teste.local");
    const logo = await enviar(sb.deps, { email: LUCIANA.email, senha: LUCIANA.senha });
    expect(logo.estado).toMatchObject({ mensagem: MENSAGENS.bloqueado });
    expect(sb.estado.sessaoDoAuth).toBeNull();
    // Passados os 15 minutos da marca, a senha certa entra.
    sb.contagem.delete("bloqueio:login:luciana@teste.local");
    expect((await enviar(sb.deps, { email: LUCIANA.email, senha: LUCIANA.senha })).destino).toBe(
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

const FRASE = "Se o e-mail estiver cadastrado, enviamos um link para criar uma nova senha.";

/** Auth simulado da recuperação: contas, links mandados e a contagem dos pedidos. */
function recuperacaoSimulada(contas: string[]) {
  const enviados: string[] = [];
  const pedidos = new Map<string, number>();
  const deps: DepsPedido = {
    async contarPedido(chave) {
      const n = (pedidos.get(chave) ?? 0) + 1;
      pedidos.set(chave, n);
      return n <= 3;
    },
    async enviarLink(email) {
      // Como o Supabase: sem conta, nada sai, e a resposta é a mesma.
      if (contas.includes(email)) enviados.push(email);
    },
  };
  return { deps, enviados };
}

describe("pedirLink", () => {
  it("answers the same sentence with or without an account", async () => {
    const r = recuperacaoSimulada([LUCIANA.email]);
    const comConta = await pedirLink(
      IDLE_PEDIDO,
      formulario({ email: "Luciana@teste.local" }),
      r.deps,
    );
    const semConta = await pedirLink(
      IDLE_PEDIDO,
      formulario({ email: "ninguem@teste.local" }),
      r.deps,
    );
    expect(comConta).toEqual({ status: "enviado", mensagem: FRASE });
    expect(semConta).toEqual(comConta);
    expect(r.enviados).toEqual([LUCIANA.email]);
  });

  it("sends no fourth email in 15 minutes", async () => {
    const r = recuperacaoSimulada([LUCIANA.email]);
    for (let i = 0; i < 4; i++) {
      const estado = await pedirLink(IDLE_PEDIDO, formulario({ email: LUCIANA.email }), r.deps);
      expect(estado).toEqual({ status: "enviado", mensagem: FRASE });
    }
    expect(r.enviados).toHaveLength(3);
  });
});

const IDLE_PEDIDO = { status: "idle" } as const;
const IDLE_TROCA = { status: "idle" } as const;

/** Auth simulado da troca: links válidos de uso único, senha, sessões abertas. */
function trocaSimulada(linksValidos: string[]) {
  const estado = {
    senha: "senha-antiga-123",
    sessoes: ["outro-computador", "celular"],
    sessaoDoLink: false,
    cookie: null as string | null,
    usados: new Set<string>(),
  };
  const deps: DepsTroca = {
    async verificarLink(tokenHash) {
      if (!linksValidos.includes(tokenHash) || estado.usados.has(tokenHash)) return false;
      estado.usados.add(tokenHash);
      estado.sessaoDoLink = true;
      return true;
    },
    async trocarSenhaNoAuth(senha) {
      if (!estado.sessaoDoLink) return false;
      estado.senha = senha;
      return true;
    },
    async sair(escopo) {
      if (escopo === "others") estado.sessoes = [];
      else estado.sessaoDoLink = false;
    },
    async gravarSessao(valor) {
      estado.cookie = valor;
    },
    agora: () => AGORA,
    segredo: SEGREDO,
    redirecionar: (destino) => {
      throw new Redirecionou(destino);
    },
  };
  return { deps, estado };
}

async function trocar(deps: DepsTroca, campos: Record<string, string>) {
  try {
    return { estado: await trocarSenha(IDLE_TROCA, formulario(campos), deps), destino: null };
  } catch (e) {
    if (e instanceof Redirecionou) return { estado: null, destino: e.destino };
    throw e;
  }
}

describe("trocarSenha", () => {
  it("changes the password signs out other sessions and goes to the agenda", async () => {
    const t = trocaSimulada(["hash-bom"]);
    const r = await trocar(t.deps, {
      token_hash: "hash-bom",
      type: "recovery",
      senha: "nova-senha-123",
      repetir: "nova-senha-123",
    });
    expect(r.destino).toBe("/admin/agenda");
    expect(t.estado.senha).toBe("nova-senha-123");
    expect(t.estado.sessoes).toEqual([]);
    expect(t.estado.sessaoDoLink).toBe(true);
    expect(lerSessao(t.estado.cookie ?? undefined, AGORA, SEGREDO).estado).toBe("ok");
  });

  it("with an invalid link shows that it no longer works", async () => {
    const t = trocaSimulada(["hash-bom"]);
    const campos = { type: "recovery", senha: "nova-senha-123", repetir: "nova-senha-123" };
    // Usado uma vez, o mesmo link não vale mais; um link desconhecido ou ausente também não.
    await trocar(t.deps, { ...campos, token_hash: "hash-bom" });
    for (const token_hash of ["hash-bom", "hash-vencido", ""]) {
      const r = await trocar(t.deps, {
        ...campos,
        token_hash,
        senha: "outra-senha-456",
        repetir: "outra-senha-456",
      });
      expect(r.estado, token_hash).toEqual({
        status: "link",
        mensagem: "Este link não vale mais. Peça um novo.",
      });
    }
    expect(t.estado.senha).toBe("nova-senha-123");
  });

  it("refuses different or short passwords next to the field", async () => {
    const t = trocaSimulada(["hash-bom"]);
    const curta = await trocar(t.deps, {
      token_hash: "hash-bom",
      senha: "123456789",
      repetir: "123456789",
    });
    expect(curta.estado).toEqual({
      status: "campos",
      erros: { senha: "A senha precisa ter pelo menos 10 caracteres." },
    });
    const diferentes = await trocar(t.deps, {
      token_hash: "hash-bom",
      senha: "nova-senha-123",
      repetir: "nova-senha-124",
    });
    expect(diferentes.estado).toEqual({
      status: "campos",
      erros: { repetir: "As duas senhas precisam ser iguais." },
    });
    expect(t.estado.senha).toBe("senha-antiga-123");
    // O link não foi gasto: a troca certa ainda passa.
    const certa = await trocar(t.deps, {
      token_hash: "hash-bom",
      senha: "nova-senha-123",
      repetir: "nova-senha-123",
    });
    expect(certa.destino).toBe("/admin/agenda");
  });
});
