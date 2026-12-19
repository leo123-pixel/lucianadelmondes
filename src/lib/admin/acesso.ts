import { INICIO_DO_PAINEL } from "./proxy";
import { criarSessao } from "./sessao";

/**
 * Entrar e sair do painel (AU-01). O Supabase Auth confere a senha; aqui ficam o bloqueio
 * por tentativas (só os erros contam), a regra de equipe (`profiles`) e o cookie do prazo.
 * As Server Actions em `acoes.ts` chamam estas funções com as dependências reais.
 */

export const MENSAGENS = {
  incorretos: "E-mail ou senha incorretos.",
  bloqueado: "Muitas tentativas. Tente de novo em 15 minutos.",
  indisponivel: "Não conseguimos entrar agora. Tente de novo em alguns minutos.",
  semAcesso: "Esta conta não tem acesso ao painel.",
  expirou: "Sua sessão expirou. Entre de novo.",
  saiu: "Você saiu do painel.",
} as const;

/** O aviso do login para cada `?motivo=` (proxy, `exigirEquipe` e "Sair"). */
export function mensagemDoMotivo(motivo: string | undefined): string | null {
  if (motivo === "expirou") return MENSAGENS.expirou;
  if (motivo === "saiu") return MENSAGENS.saiu;
  if (motivo === "sem-acesso") return MENSAGENS.semAcesso;
  return null;
}

/**
 * 5 erros em 15 minutos: a sexta tentativa grava a marca do bloqueio, que vale 15 minutos a
 * partir dela, mesmo que os erros saiam da janela antes (AD-043, 2).
 */
export const LIMITE_DE_ERROS = 5;
export const JANELA_SEGUNDOS = 900;
export const chaveDoLogin = (email: string) => `login:${email}`;
export const chaveDoBloqueio = (email: string) => `bloqueio:login:${email}`;

export type EstadoLogin = { status: "idle" } | { status: "erro"; mensagem: string; email: string };

export type ResultadoDoAuth =
  { ok: true; userId: string } | { ok: false; motivo: "credenciais" | "indisponivel" };

export type DepsAcesso = {
  /** Marcas da chave nos últimos 15 minutos, sem contar mais uma (`rate_limit_count`). */
  contarErros(chave: string): Promise<number>;
  /** Grava uma marca no instante exato (`rate_limit_mark`): um erro ou o bloqueio. */
  contarErro(chave: string): Promise<void>;
  /** `signInWithPassword`; a sessão do Auth fica aberta quando dá certo. */
  entrarNoAuth(email: string, senha: string): Promise<ResultadoDoAuth>;
  /** A linha de `profiles`, ou `null`; erro do banco lança. */
  perfil(userId: string): Promise<{ full_name: string } | null>;
  /** Encerra a sessão do Auth (`scope`: só este navegador ou também os outros). */
  sair(escopo?: "local" | "others"): Promise<void>;
  gravarSessao(valor: string): Promise<void>;
  apagarSessao(): Promise<void>;
  agora(): Date;
  segredo?: string;
  /** `redirect()` do Next: não volta. */
  redirecionar(destino: string): never;
};

/**
 * O destino depois do login: `voltar` só quando é um caminho do painel (`/admin/...`),
 * conferido depois de normalizado (sem `..` nem outro domínio); senão, a Agenda (AU-01,
 * AC 1 e 6).
 */
export function destinoSeguro(voltar: string | null | undefined): string {
  if (!voltar || !voltar.startsWith("/admin/")) return INICIO_DO_PAINEL;
  try {
    const base = "http://painel.local";
    const url = new URL(voltar, base);
    if (url.origin !== base || !url.pathname.startsWith("/admin/")) return INICIO_DO_PAINEL;
    return `${url.pathname}${url.search}`;
  } catch {
    return INICIO_DO_PAINEL;
  }
}

const texto = (formData: FormData, campo: string) => {
  const valor = formData.get(campo);
  return typeof valor === "string" ? valor : "";
};

/**
 * Entrar (AU-01): antes de tentar, confere a marca do bloqueio (15 minutos desde a sexta
 * tentativa) e os erros do e-mail nos últimos 15 minutos (com 5, esta tentativa grava o
 * bloqueio e é recusada, mesmo com a senha certa); senha errada conta um erro e mostra a mensagem única
 * com o e-mail mantido; Auth ou banco fora mostram o aviso de indisponível sem contar nada;
 * conta sem perfil sai; o acerto cria o cookie do prazo e vai a `voltar` ou à Agenda.
 */
export async function entrar(
  _anterior: EstadoLogin,
  formData: FormData,
  deps: DepsAcesso,
): Promise<EstadoLogin> {
  const digitado = texto(formData, "email").trim();
  const email = digitado.toLowerCase();
  const senha = texto(formData, "senha");
  const erro = (mensagem: string): EstadoLogin => ({ status: "erro", mensagem, email: digitado });
  if (!email || !senha) return erro(MENSAGENS.incorretos);

  const chave = chaveDoLogin(email);
  const bloqueio = chaveDoBloqueio(email);
  try {
    if ((await deps.contarErros(bloqueio)) > 0) return erro(MENSAGENS.bloqueado);
    if ((await deps.contarErros(chave)) >= LIMITE_DE_ERROS) {
      await deps.contarErro(bloqueio);
      return erro(MENSAGENS.bloqueado);
    }
  } catch (e) {
    console.error("login: contagem de tentativas indisponível", e);
    return erro(MENSAGENS.indisponivel);
  }

  const auth = await deps.entrarNoAuth(email, senha);
  if (!auth.ok) {
    if (auth.motivo === "indisponivel") return erro(MENSAGENS.indisponivel);
    try {
      await deps.contarErro(chave);
    } catch (e) {
      console.error("login: não foi possível contar o erro", e);
    }
    return erro(MENSAGENS.incorretos);
  }

  let perfil: { full_name: string } | null;
  try {
    perfil = await deps.perfil(auth.userId);
  } catch (e) {
    console.error("login: perfil indisponível", e);
    await deps.sair();
    return erro(MENSAGENS.indisponivel);
  }
  if (!perfil) {
    await deps.sair();
    return erro(MENSAGENS.semAcesso);
  }

  await deps.gravarSessao(criarSessao(deps.agora(), deps.segredo));
  return deps.redirecionar(destinoSeguro(texto(formData, "voltar")));
}

/** Sair (AU-01, AC 5): encerra a sessão do Auth, apaga o prazo e vai ao login com o aviso. */
export async function sair(deps: DepsAcesso): Promise<never> {
  await deps.sair();
  await deps.apagarSessao();
  return deps.redirecionar("/admin/login?motivo=saiu");
}

// Recuperar e redefinir a senha (AU-02) ------------------------------------------------

export const MENSAGENS_SENHA = {
  enviado: "Se o e-mail estiver cadastrado, enviamos um link para criar uma nova senha.",
  semEmail: "Informe o seu e-mail.",
  curta: "A senha precisa ter pelo menos 10 caracteres.",
  diferentes: "As duas senhas precisam ser iguais.",
  linkInvalido: "Este link não vale mais. Peça um novo.",
  naoTrocou: "Não conseguimos trocar a senha agora. Peça um novo link.",
} as const;

/** Mais de 3 pedidos de link em 15 minutos do mesmo e-mail não mandam outro (AU-02, AC 6). */
export const LIMITE_DE_PEDIDOS = 3;
export const SENHA_MINIMA = 10;
export const chaveDaRecuperacao = (email: string) => `recuperar:${email}`;

export type EstadoPedido =
  | { status: "idle" }
  | { status: "enviado"; mensagem: string }
  | { status: "invalido"; erro: string };

export type DepsPedido = {
  /** Conta o pedido e diz se ainda está no limite (`checkRateLimit`). */
  contarPedido(chave: string): Promise<boolean>;
  /** `resetPasswordForEmail` com o link para `/admin/redefinir-senha`. */
  enviarLink(email: string): Promise<void>;
};

/**
 * Pedir o link (AU-02, AC 1 e 6): responde sempre a mesma frase, exista a conta ou não;
 * acima de 3 pedidos em 15 minutos, não manda outro. Uma falha no envio também não muda a
 * resposta (não revela se a conta existe).
 */
export async function pedirLink(
  _anterior: EstadoPedido,
  formData: FormData,
  deps: DepsPedido,
): Promise<EstadoPedido> {
  const email = texto(formData, "email").trim().toLowerCase();
  if (!email) return { status: "invalido", erro: MENSAGENS_SENHA.semEmail };
  const resposta: EstadoPedido = { status: "enviado", mensagem: MENSAGENS_SENHA.enviado };
  if (!(await deps.contarPedido(chaveDaRecuperacao(email)))) return resposta;
  try {
    await deps.enviarLink(email);
  } catch (e) {
    console.error("recuperação: o link não saiu", e);
  }
  return resposta;
}

export type TipoDoLink = "recovery" | "invite";

export type EstadoTroca =
  | { status: "idle" }
  | { status: "campos"; erros: { senha?: string; repetir?: string } }
  | { status: "link"; mensagem: string };

export type DepsTroca = {
  /** `verifyOtp` com o `token_hash` do e-mail: abre a sessão do link; `false` se não vale. */
  verificarLink(tokenHash: string, tipo: TipoDoLink): Promise<boolean>;
  /** `updateUser({ password })` com a sessão do link. */
  trocarSenhaNoAuth(senha: string): Promise<boolean>;
  sair(escopo?: "local" | "others"): Promise<void>;
  gravarSessao(valor: string): Promise<void>;
  agora(): Date;
  segredo?: string;
  redirecionar(destino: string): never;
};

/** As regras da senha nova (AU-02, AC 5), com o motivo junto do campo. */
export function conferirSenhas(senha: string, repetir: string) {
  const erros: { senha?: string; repetir?: string } = {};
  if (senha.length < SENHA_MINIMA) erros.senha = MENSAGENS_SENHA.curta;
  else if (senha !== repetir) erros.repetir = MENSAGENS_SENHA.diferentes;
  return erros;
}

/**
 * Trocar a senha pelo link do e-mail (AU-02, AC 3 a 5), também o do convite: confere as
 * senhas antes de usar o link (um erro de digitação não gasta o link); o link que não vale
 * mais mostra o aviso; a troca encerra as outras sessões, cria o cookie do prazo e vai à
 * Agenda.
 */
export async function trocarSenha(
  _anterior: EstadoTroca,
  formData: FormData,
  deps: DepsTroca,
): Promise<EstadoTroca> {
  const senha = texto(formData, "senha");
  const erros = conferirSenhas(senha, texto(formData, "repetir"));
  if (erros.senha || erros.repetir) return { status: "campos", erros };

  const tokenHash = texto(formData, "token_hash");
  const tipo: TipoDoLink = texto(formData, "type") === "invite" ? "invite" : "recovery";
  const link: EstadoTroca = { status: "link", mensagem: MENSAGENS_SENHA.linkInvalido };
  if (!tokenHash) return link;
  if (!(await deps.verificarLink(tokenHash, tipo))) return link;
  if (!(await deps.trocarSenhaNoAuth(senha))) {
    await deps.sair();
    return { status: "link", mensagem: MENSAGENS_SENHA.naoTrocou };
  }
  await deps.sair("others");
  await deps.gravarSessao(criarSessao(deps.agora(), deps.segredo));
  return deps.redirecionar(INICIO_DO_PAINEL);
}
