import { expect, type Page } from "@playwright/test";
import { assinarSessao } from "../src/lib/admin/sessao";
import { env, serviceClient } from "./db";
import { testEmail } from "./mailpit";

/**
 * Contas de equipe dos e2e do painel: criadas pelo service role no próprio teste, com
 * e-mail sorteado (os testes rodam em paralelo), e apagadas no fim. Os endereços usam
 * `http://localhost`: o cookie do prazo é `secure` no servidor de produção do e2e, e o
 * navegador só o guarda em `localhost`.
 */

export type ContaDeTeste = { id: string; email: string; senha: string; nome: string };

export const SENHA_DE_TESTE = "senha-de-teste-123";

/** Cria o usuário no Auth (e-mail confirmado) e, salvo `semPerfil`, a linha `profiles`. */
export async function criarConta(
  opts: { nome?: string; semPerfil?: boolean; papel?: "admin" | "recepcao" } = {},
): Promise<ContaDeTeste> {
  const db = serviceClient();
  const email = testEmail("admin");
  const nome = opts.nome ?? "Luciana Teste";
  const { data, error } = await db.auth.admin.createUser({
    email,
    password: SENHA_DE_TESTE,
    email_confirm: true,
  });
  if (error || !data.user) throw error ?? new Error("usuário não criado");
  const id = data.user.id;
  if (!opts.semPerfil) {
    const { error: erroPerfil } = await db
      .from("profiles")
      .insert({ user_id: id, full_name: nome, role: opts.papel ?? "admin" });
    if (erroPerfil) throw erroPerfil;
  }
  return { id, email, senha: SENHA_DE_TESTE, nome };
}

/** Apaga as contas (o perfil vai junto, por `on delete cascade`) e o contador do login. */
export async function apagarContas(contas: Array<ContaDeTeste | { id: string; email: string }>) {
  const db = serviceClient();
  for (const conta of contas) {
    await db.auth.admin.deleteUser(conta.id).catch(() => undefined);
    await db
      .from("rate_limits")
      .delete()
      .in("key", [`login:${conta.email}`, `recuperar:${conta.email}`]);
  }
}

/** O usuário do Auth com este e-mail, ou `null`. */
export async function usuarioPorEmail(email: string) {
  const db = serviceClient();
  for (let pagina = 1; ; pagina++) {
    const { data, error } = await db.auth.admin.listUsers({ page: pagina, perPage: 1000 });
    if (error) throw error;
    const achado = data.users.find((u) => u.email === email);
    if (achado) return achado;
    if (data.users.length < 1000) return null;
  }
}

/** Preenche o login e envia. */
export async function enviarLogin(page: Page, email: string, senha: string) {
  await page.getByLabel("E-mail").fill(email);
  await page.getByLabel("Senha", { exact: true }).fill(senha);
  await page.getByRole("button", { name: "Entrar" }).click();
}

/** Entra pelo formulário e espera a Agenda (ou o destino de `voltar`). */
export async function entrar(page: Page, conta: ContaDeTeste, voltar?: string) {
  const busca = voltar ? `?voltar=${encodeURIComponent(voltar)}` : "";
  await page.goto(`/admin/login${busca}`);
  await enviarLogin(page, conta.email, conta.senha);
  await expect(page).toHaveURL(
    new RegExp(`${(voltar ?? "/admin/agenda").replace(/[?]/g, "\\?")}$`),
  );
}

/**
 * O cookie do prazo com início e última atividade dados, assinado como em
 * `src/lib/admin/sessao.ts` com o `BOOKING_TOKEN_SECRET` do `.env.local`.
 */
export function cookieDoPrazo(inicio: number, ultimo: number) {
  return assinarSessao({ inicio, ultimo }, env("BOOKING_TOKEN_SECRET"));
}
