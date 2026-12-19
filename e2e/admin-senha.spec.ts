import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { type Browser, expect, type Page, test } from "@playwright/test";
import {
  apagarContas,
  type ContaDeTeste,
  criarConta,
  enviarLogin,
  entrar,
  usuarioPorEmail,
} from "./admin";
import { env, serviceClient } from "./db";
import { apagarBuscas, buscar, esperar, ler, testEmail } from "./mailpit";

/**
 * E7 no navegador com o Mailpit (AU-02, AU-03): recuperar a senha pelo link do e-mail e
 * criar a conta com `pnpm admin:criar` contra o Supabase local.
 */

const ENVIADO = "Se o e-mail estiver cadastrado, enviamos um link para criar uma nova senha.";
const LINK_INVALIDO = "Este link não vale mais. Peça um novo.";
const CURTA = "A senha precisa ter pelo menos 10 caracteres.";
const DIFERENTES = "As duas senhas precisam ser iguais.";
const INCORRETOS = "E-mail ou senha incorretos.";
const NOVA_SENHA = "nova-senha-segura-456";

const contas: Array<ContaDeTeste | { id: string; email: string }> = [];
const buscas: string[] = [];
async function conta(opts?: Parameters<typeof criarConta>[0]) {
  const nova = await criarConta(opts);
  contas.push(nova);
  buscas.push(`to:${nova.email}`);
  return nova;
}

test.afterEach(async () => {
  await apagarContas(contas.splice(0));
  await apagarBuscas(buscas.splice(0));
});

/** Pede o link em `/admin/recuperar-senha` e espera a resposta. */
async function pedirLink(page: Page, email: string) {
  await page.goto("/admin/recuperar-senha");
  await page.getByLabel("E-mail").fill(email);
  await page.getByRole("button", { name: "Enviar link" }).click();
  await expect(page.locator("[data-enviado]")).toHaveText(ENVIADO);
}

/** O `href` do `<a>` cujo texto é `rotulo` (os modelos do Auth quebram o `</a\n>`). */
function linkPeloTexto(html: string, rotulo: string) {
  const rx = /<a\b[^>]*href="([^"]*)"[^>]*>([\s\S]*?)<\/a\s*>/g;
  for (const m of html.matchAll(rx)) {
    if ((m[2] ?? "").replace(/<[^>]*>/g, "").trim() === rotulo) {
      return (m[1] ?? "").replace(/&amp;/g, "&");
    }
  }
  return undefined;
}

/** O link do único e-mail com este assunto para o endereço. */
async function linkDoEmail(email: string, rotulo: string) {
  const [resumo] = await esperar(`to:${email}`, 1);
  const mensagem = await ler(resumo!.ID);
  const link = linkPeloTexto(mensagem.HTML, rotulo);
  expect(link, "link no e-mail").toBeTruthy();
  return { mensagem, link: link! };
}

async function salvarSenha(page: Page, senha: string, repetir = senha) {
  await page.getByLabel("Nova senha", { exact: true }).fill(senha);
  await page.getByLabel("Repita a nova senha").fill(repetir);
  await page.getByRole("button", { name: "Salvar nova senha" }).click();
}

/** Entra num navegador limpo e diz onde parou: a Agenda ou o erro do login. */
async function tentarEntrar(browser: Browser, email: string, senha: string) {
  const contexto = await browser.newContext();
  const page = await contexto.newPage();
  try {
    await page.goto("/admin/login");
    const resposta = page.waitForResponse((r) => r.request().method() === "POST");
    await enviarLogin(page, email, senha);
    await resposta;
    await page.waitForLoadState("networkidle");
    if (new URL(page.url()).pathname === "/admin/agenda") return "agenda";
    return (await page.locator("[data-erro]").textContent())?.trim() ?? "";
  } finally {
    await contexto.close();
  }
}

const executar = promisify(execFile);

/** `pnpm admin:criar` contra o Supabase local, com o site do e2e no link do convite. */
/**
 * Leva o envio do link de redefinição da conta para `minutos` atrás, como se o tempo
 * passasse (o Auth confere `recovery_sent_at` mais o `otp_expiry` de 3600 s).
 */
async function envelhecerLink(email: string, minutos: number) {
  const banco =
    process.env.SUPABASE_DB_URL ?? "postgresql://postgres:postgres@127.0.0.1:54322/postgres";
  const { stdout } = await executar("psql", [
    banco,
    "-Atc",
    `update auth.users set recovery_sent_at = now() - interval '${minutos} minutes' where email = '${email.replace(/'/g, "''")}' returning 1`,
  ]);
  expect(stdout.trim().split("\n")[0]).toBe("1");
}

async function adminCriar(nome: string, email: string, baseURL: string) {
  try {
    const { stdout, stderr } = await executar(
      "pnpm",
      ["-s", "admin:criar", "--nome", nome, "--email", email],
      { env: { ...process.env, NEXT_PUBLIC_SITE_URL: baseURL } },
    );
    return { codigo: 0, saida: `${stdout}${stderr}` };
  } catch (e) {
    const erro = e as { code?: number; stdout?: string; stderr?: string };
    return { codigo: erro.code ?? 1, saida: `${erro.stdout ?? ""}${erro.stderr ?? ""}` };
  }
}

test.describe("admin senha", () => {
  test("the reset request answers the same with or without an account", async ({ page }) => {
    const luciana = await conta();
    const semConta = testEmail("sem-conta");
    buscas.push(`to:${semConta}`);

    await pedirLink(page, luciana.email);
    await pedirLink(page, semConta);

    // Só a conta recebe o e-mail.
    await esperar(`to:${luciana.email}`, 1);
    await page.waitForTimeout(1500);
    expect(await buscar(`to:${semConta}`)).toHaveLength(0);
  });

  test("the reset email is in portuguese and links to the reset page", async ({
    page,
    baseURL,
  }) => {
    const luciana = await conta();
    await pedirLink(page, luciana.email);
    const { mensagem, link } = await linkDoEmail(luciana.email, "Criar nova senha");

    expect(mensagem.Subject).toBe("Crie uma nova senha");
    expect(mensagem.Text + mensagem.HTML).toContain(
      "O link vale por 1 hora e pode ser usado uma vez.",
    );
    const url = new URL(link);
    expect(`${url.origin}${url.pathname}`).toBe(`${baseURL}/admin/redefinir-senha`);
    expect(url.searchParams.get("type")).toBe("recovery");
    expect(url.searchParams.get("token_hash")).toMatch(/\S{20,}/);

    await page.goto(link);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(/criar nova senha/i);
    await expect(page.getByLabel("Nova senha", { exact: true })).toBeVisible();

    // Válido por 1 hora: com o envio 61 minutos atrás, o link não vale mais.
    await envelhecerLink(luciana.email, 61);
    await salvarSenha(page, NOVA_SENHA);
    await expect(page.getByText(LINK_INVALIDO)).toBeVisible();
    await expect(page).toHaveURL(/\/admin\/redefinir-senha/);

    // Com 59 minutos, ainda vale, mesmo com a senha no mínimo de 10 caracteres.
    const outra = await conta();
    await pedirLink(page, outra.email);
    const { link: linkDaOutra } = await linkDoEmail(outra.email, "Criar nova senha");
    await envelhecerLink(outra.email, 59);
    await page.goto(linkDaOutra);
    await salvarSenha(page, "dez-letras");
    await expect(page).toHaveURL(/\/admin\/agenda$/);
  });

  test("the password reset works without javascript", async ({ browser }) => {
    const contexto = await browser.newContext({ javaScriptEnabled: false });
    const page = await contexto.newPage();
    try {
      const luciana = await conta();
      await pedirLink(page, luciana.email);
      const { link } = await linkDoEmail(luciana.email, "Criar nova senha");
      await page.goto(link);
      // A recusa da senha curta chega pelo envio do formulário, sem script.
      await salvarSenha(page, "curta");
      const nova = page.getByLabel("Nova senha", { exact: true });
      await expect(nova).toHaveAttribute("aria-invalid", "true");
      await expect(nova).toHaveAccessibleDescription(new RegExp(CURTA));
      await salvarSenha(page, NOVA_SENHA);
      await expect(page).toHaveURL(/\/admin\/agenda$/);
      await expect(page.getByRole("heading", { level: 1 })).toHaveText(/agenda/i);
    } finally {
      await contexto.close();
    }
  });

  test("a new password works and the old one no longer does", async ({ page, browser }) => {
    const luciana = await conta();
    // Uma sessão aberta em outro navegador antes da troca.
    const outro = await browser.newContext();
    const outraPagina = await outro.newPage();
    try {
      await entrar(outraPagina, luciana);

      await pedirLink(page, luciana.email);
      const { link } = await linkDoEmail(luciana.email, "Criar nova senha");
      await page.goto(link);
      await salvarSenha(page, NOVA_SENHA);
      await expect(page).toHaveURL(/\/admin\/agenda$/);
      await expect(page.getByRole("heading", { level: 1 })).toHaveText(/agenda/i);

      // A outra sessão acabou.
      await outraPagina.goto("/admin/vitrine");
      await expect(outraPagina).toHaveURL(/\/admin\/login/);
    } finally {
      await outro.close();
    }

    expect(await tentarEntrar(browser, luciana.email, luciana.senha)).toBe(INCORRETOS);
    expect(await tentarEntrar(browser, luciana.email, NOVA_SENHA)).toBe("agenda");
  });

  test("a used link no longer works", async ({ page, browser }) => {
    const luciana = await conta();
    await pedirLink(page, luciana.email);
    const { link } = await linkDoEmail(luciana.email, "Criar nova senha");
    await page.goto(link);
    await salvarSenha(page, NOVA_SENHA);
    await expect(page).toHaveURL(/\/admin\/agenda$/);

    // O mesmo link, de novo, em outro navegador.
    const contexto = await browser.newContext();
    const outra = await contexto.newPage();
    try {
      await outra.goto(link);
      await salvarSenha(outra, "outra-senha-qualquer-789");
      await expect(outra.locator("[data-link-invalido]")).toHaveText(LINK_INVALIDO);
      const pedirOutro = outra.getByRole("link", { name: "Pedir um novo link" });
      await expect(pedirOutro).toHaveAttribute("href", "/admin/recuperar-senha");
    } finally {
      await contexto.close();
    }
    // A senha continua a da primeira troca.
    expect(await tentarEntrar(browser, luciana.email, NOVA_SENHA)).toBe("agenda");

    // Sem `token_hash`, o aviso aparece de imediato.
    await page.goto("/admin/redefinir-senha");
    await expect(page.locator("[data-link-invalido]")).toHaveText(LINK_INVALIDO);
  });

  test("different or short passwords are refused", async ({ page, browser }) => {
    const luciana = await conta();
    await pedirLink(page, luciana.email);
    const { link } = await linkDoEmail(luciana.email, "Criar nova senha");
    await page.goto(link);

    // Curta: o motivo fica junto do campo "Nova senha".
    await salvarSenha(page, "curta-123");
    const nova = page.getByLabel("Nova senha", { exact: true });
    await expect(nova).toHaveAttribute("aria-invalid", "true");
    await expect(nova).toHaveAccessibleDescription(new RegExp(CURTA));

    // Diferentes: o motivo fica junto de "Repita a nova senha".
    await salvarSenha(page, NOVA_SENHA, `${NOVA_SENHA}-x`);
    const repetir = page.getByLabel("Repita a nova senha");
    await expect(repetir).toHaveAttribute("aria-invalid", "true");
    await expect(repetir).toHaveAccessibleDescription(new RegExp(DIFERENTES));
    await expect(page).toHaveURL(/\/admin\/redefinir-senha\?/);

    // A senha não mudou.
    expect(await tentarEntrar(browser, luciana.email, luciana.senha)).toBe("agenda");
  });

  test("a fourth request in 15 minutes sends no email", async ({ page }) => {
    const luciana = await conta();
    for (let i = 1; i <= 4; i++) {
      await pedirLink(page, luciana.email);
      // O Auth local recusa outro e-mail ao mesmo endereço em menos de 1 segundo.
      await page.waitForTimeout(1200);
    }
    await esperar(`to:${luciana.email}`, 3);
    await page.waitForTimeout(2000);
    expect(await buscar(`to:${luciana.email}`)).toHaveLength(3);
  });

  test("admin criar creates the user the admin profile and sends the invite", async ({
    page,
    baseURL,
  }) => {
    const email = testEmail("convite");
    buscas.push(`to:${email}`);
    const resultado = await adminCriar("Luciana Convite", email, baseURL!);
    const usuario = await usuarioPorEmail(email);
    if (usuario) contas.push({ id: usuario.id, email });
    expect(resultado.codigo, resultado.saida).toBe(0);
    expect(resultado.saida).not.toContain(env("SUPABASE_SERVICE_ROLE_KEY"));
    expect(usuario).not.toBeNull();

    const { data: perfil, error } = await serviceClient()
      .from("profiles")
      .select("full_name, role")
      .eq("user_id", usuario!.id)
      .single();
    expect(error).toBeNull();
    expect(perfil).toEqual({ full_name: "Luciana Convite", role: "admin" });

    const { mensagem, link } = await linkDoEmail(email, "Criar minha senha");
    expect(mensagem.Subject).toBe("Seu acesso ao painel da Plenitude");
    const url = new URL(link);
    expect(`${url.origin}${url.pathname}`).toBe(`${baseURL}/admin/redefinir-senha`);
    expect(url.searchParams.get("type")).toBe("invite");

    // O convite leva a criar a senha e a entrar no painel.
    await page.goto(link);
    await salvarSenha(page, NOVA_SENHA);
    await expect(page).toHaveURL(/\/admin\/agenda$/);
    await expect(page.locator("[data-menu-lateral]")).toContainText("Luciana Convite");
  });

  test("admin criar refuses an existing email", async ({ baseURL }) => {
    const luciana = await conta();
    const resultado = await adminCriar("Outra Pessoa", luciana.email, baseURL!);
    expect(resultado.codigo).not.toBe(0);
    expect(resultado.saida).toContain("Já existe uma conta com este e-mail.");

    // Nada mudou: o mesmo usuário, o mesmo perfil, nenhum convite.
    expect((await usuarioPorEmail(luciana.email))?.id).toBe(luciana.id);
    const { data: perfis } = await serviceClient()
      .from("profiles")
      .select("full_name")
      .eq("user_id", luciana.id);
    expect(perfis).toEqual([{ full_name: luciana.nome }]);
    await new Promise((r) => setTimeout(r, 1500));
    expect(await buscar(`to:${luciana.email}`)).toHaveLength(0);
  });

  test("public sign up is refused", async ({ request }) => {
    const email = testEmail("cadastro");
    const resposta = await request.post(`${env("NEXT_PUBLIC_SUPABASE_URL")}/auth/v1/signup`, {
      headers: { apikey: env("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY") },
      data: { email, password: "senha-qualquer-123" },
    });
    expect(resposta.status()).toBeGreaterThanOrEqual(400);
    expect(resposta.status()).toBeLessThan(500);
    expect(await resposta.text()).toMatch(/signup.*disabled|signups not allowed/i);
    const usuario = await usuarioPorEmail(email);
    if (usuario) contas.push({ id: usuario.id, email });
    expect(usuario).toBeNull();
  });
});
