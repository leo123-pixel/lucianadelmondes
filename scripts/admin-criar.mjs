// `pnpm admin:criar --nome "<nome>" --email "<e-mail>"` (E7, AU-03): cria a conta de admin
// da clínica sem cadastro público. Com `NEXT_PUBLIC_SUPABASE_URL` e
// `SUPABASE_SERVICE_ROLE_KEY` do ambiente, convida o e-mail pelo Supabase Auth (a pessoa
// cria a própria senha pelo link, em `/admin/redefinir-senha`) e cria a linha `profiles`
// com papel `admin`. Nunca imprime a chave.
import { createClient } from "@supabase/supabase-js";
import { pathToFileURL } from "node:url";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const MENSAGENS = {
  uso: 'Uso: pnpm admin:criar --nome "<nome>" --email "<e-mail>"',
  semNome: "Informe o nome com --nome.",
  semEmail: "Informe o e-mail com --email.",
  emailInvalido: "O e-mail informado não é válido.",
  existe: "Já existe uma conta com este e-mail.",
  semAmbiente: (nomes) => `Faltam variáveis de ambiente: ${nomes.join(", ")}.`,
  falhou: "Não foi possível criar a conta. Nada foi criado.",
  criada: (email) =>
    `Conta criada para ${email}, com papel admin. Mandamos o convite para a pessoa criar a senha.`,
};

/** `--nome` e `--email` (também na forma `--nome=...`). */
export function lerArgumentos(argv) {
  const args = {};
  for (let i = 0; i < argv.length; i++) {
    const [chave, valorJunto] = argv[i].split(/=(.*)/s, 2);
    if (chave !== "--nome" && chave !== "--email") continue;
    const valor = valorJunto ?? argv[i + 1];
    if (valorJunto === undefined) i++;
    args[chave.slice(2)] = typeof valor === "string" ? valor : "";
  }
  return { nome: (args.nome ?? "").trim(), email: (args.email ?? "").trim().toLowerCase() };
}

/** O que falta ou está errado nos argumentos, ou `null`. */
export function conferirArgumentos({ nome, email }) {
  if (!nome) return MENSAGENS.semNome;
  if (!email) return MENSAGENS.semEmail;
  if (!EMAIL.test(email)) return MENSAGENS.emailInvalido;
  return null;
}

/**
 * Cria a conta: confere antes se o e-mail já tem conta (o Auth reenviaria o convite a uma
 * conta convidada e ainda sem senha), convida e cria o perfil; se o perfil falha, apaga o
 * usuário recém-convidado, para não sobrar conta sem perfil.
 * `deps.convidar` devolve `{ id }` ou `{ existe: true }`.
 */
export async function criarAdmin({ nome, email }, deps) {
  if (await deps.existeConta(email)) return { ok: false, mensagem: MENSAGENS.existe };
  const convite = await deps.convidar(email, nome);
  if (convite.existe) return { ok: false, mensagem: MENSAGENS.existe };
  try {
    await deps.criarPerfil(convite.id, nome);
  } catch (erro) {
    await deps.removerUsuario(convite.id);
    throw erro;
  }
  return { ok: true, mensagem: MENSAGENS.criada(email) };
}

/** As dependências com o cliente service role do ambiente. */
export function depsDoSupabase(env) {
  const supabase = createClient(env.NEXT_PUBLIC_SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const site = (env.NEXT_PUBLIC_SITE_URL ?? "").replace(/\/+$/, "");
  return {
    async existeConta(email) {
      for (let page = 1; ; page++) {
        const { data, error } = await supabase.auth.admin.listUsers({ page, perPage: 1000 });
        if (error) throw new Error(`Auth: ${error.code ?? error.status ?? "erro"}`);
        if (data.users.some((u) => (u.email ?? "").toLowerCase() === email)) return true;
        if (data.users.length < 1000) return false;
      }
    },
    async convidar(email, nome) {
      const { data, error } = await supabase.auth.admin.inviteUserByEmail(email, {
        redirectTo: `${site}/admin/redefinir-senha`,
        data: { full_name: nome },
      });
      if (error?.code === "email_exists" || error?.status === 422) return { existe: true };
      if (error) throw new Error(`Auth: ${error.code ?? error.status ?? "erro"}`);
      return { id: data.user.id };
    },
    async criarPerfil(id, nome) {
      const { error } = await supabase
        .from("profiles")
        .insert({ user_id: id, full_name: nome, role: "admin" });
      if (error) throw new Error(`profiles: ${error.code ?? "erro"}`);
    },
    async removerUsuario(id) {
      await supabase.auth.admin.deleteUser(id);
    },
  };
}

/**
 * O comando inteiro: devolve o código de saída. `log` e `erro` recebem só as mensagens
 * acima (nunca a chave nem o erro bruto do cliente).
 */
export async function executar(argv, env, { log, erro, deps = depsDoSupabase }) {
  const args = lerArgumentos(argv);
  const problema = conferirArgumentos(args);
  if (problema) {
    erro(problema);
    erro(MENSAGENS.uso);
    return 1;
  }
  const faltam = [
    "NEXT_PUBLIC_SUPABASE_URL",
    "SUPABASE_SERVICE_ROLE_KEY",
    "NEXT_PUBLIC_SITE_URL",
  ].filter((nome) => !env[nome]);
  if (faltam.length) {
    erro(MENSAGENS.semAmbiente(faltam));
    return 1;
  }
  try {
    const resultado = await criarAdmin(args, deps(env));
    (resultado.ok ? log : erro)(resultado.mensagem);
    return resultado.ok ? 0 : 1;
  } catch (e) {
    const detalhe = e instanceof Error ? e.message : "";
    const segredo = env.SUPABASE_SERVICE_ROLE_KEY;
    erro(MENSAGENS.falhou);
    if (detalhe && !detalhe.includes(segredo)) erro(detalhe);
    return 1;
  }
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  process.exitCode = await executar(process.argv.slice(2), process.env, {
    log: (m) => console.log(m),
    erro: (m) => console.error(m),
  });
}
