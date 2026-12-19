import { expect, type Page, test } from "@playwright/test";
import {
  apagarContas,
  type ContaDeTeste,
  cookieDoPrazo,
  criarConta,
  enviarLogin,
  entrar,
} from "./admin";
import { serviceClient } from "./db";
import { interceptarFerramentas } from "./ferramentas";

/**
 * E7 no navegador (AU-01, AU-04, AU-05): login, bloqueio, "Sair", proteção do `/admin` e
 * prazo da sessão, com contas de equipe criadas no próprio teste e apagadas no fim.
 */

const INCORRETOS = "E-mail ou senha incorretos.";
const BLOQUEADO = "Muitas tentativas. Tente de novo em 15 minutos.";
const SEM_ACESSO = "Esta conta não tem acesso ao painel.";
const SAIU = "Você saiu do painel.";
const EXPIROU = "Sua sessão expirou. Entre de novo.";

/** Leva as marcas de uma chave do limite para `segundos` atrás, como se o tempo passasse. */
async function envelhecer(chave: string, segundos: number) {
  const db = serviceClient();
  const { data, error } = await db.from("rate_limits").select("count").eq("key", chave);
  if (error) throw error;
  const total = (data ?? []).reduce((soma, linha) => soma + linha.count, 0);
  expect(total).toBeGreaterThan(0);
  await db.from("rate_limits").delete().eq("key", chave).throwOnError();
  const quando = new Date(Date.now() - segundos * 1000).toISOString();
  await db
    .from("rate_limits")
    .insert({ key: chave, window_start: quando, count: total })
    .throwOnError();
}

const contas: ContaDeTeste[] = [];
async function conta(opts?: Parameters<typeof criarConta>[0]) {
  const nova = await criarConta(opts);
  contas.push(nova);
  return nova;
}

test.afterEach(async () => {
  await apagarContas(contas.splice(0));
});

// O erro é um `role="alert"` e o aviso um `role="status"` (o anúncio de rota do Next também
// é um `alert`, por isso a marca própria).
const erro = (page: Page) => page.locator("[data-erro]");
const aviso = (page: Page) => page.locator("[data-aviso]");

/**
 * Envia o login e espera a resposta: a mensagem da tentativa anterior, já na tela, não
 * prova que esta foi enviada.
 */
async function tentativa(page: Page, email: string, senha: string) {
  const resposta = page.waitForResponse((r) => r.request().method() === "POST");
  await enviarLogin(page, email, senha);
  await resposta;
}

/** O caminho e a busca do endereço atual. */
const caminhoAtual = (page: Page) => {
  const url = new URL(page.url());
  return `${url.pathname}${url.search}`;
};

const loginCom = (voltar: string, motivo?: string) => {
  const params = new URLSearchParams({ voltar });
  if (motivo) params.set("motivo", motivo);
  return `/admin/login?${params.toString()}`;
};

/** Troca o cookie do prazo pelo valor dado (como o servidor o grava). */
async function gravarPrazo(page: Page, valor: string) {
  await page.context().addCookies([
    {
      name: "admin_sessao",
      value: valor,
      domain: "localhost",
      path: "/admin",
      httpOnly: true,
      secure: true,
      sameSite: "Lax",
    },
  ]);
}

test.describe("admin acesso", () => {
  test("the right password opens the page in voltar", async ({ page }) => {
    const luciana = await conta();
    await page.goto(loginCom("/admin/leads"));
    await enviarLogin(page, luciana.email, luciana.senha);
    await expect(page).toHaveURL(/\/admin\/leads$/);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(/leads/i);

    // Sem `voltar`, a Agenda.
    await page.context().clearCookies();
    await page.goto("/admin/login");
    await enviarLogin(page, luciana.email, luciana.senha);
    await expect(page).toHaveURL(/\/admin\/agenda$/);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(/agenda/i);
  });

  test("a wrong password shows one message and keeps the email", async ({ page }) => {
    const luciana = await conta();
    await page.goto("/admin/login");
    await enviarLogin(page, luciana.email, "senha-errada-000");
    await expect(erro(page)).toHaveText(INCORRETOS);
    await expect(page).toHaveURL(/\/admin\/login$/);
    await expect(page.getByLabel("E-mail")).toHaveValue(luciana.email);
    await expect(page.getByLabel("Senha", { exact: true })).toHaveValue("");

    // Um e-mail sem conta recebe a mesma frase: nada diz qual dos dois errou.
    const semConta = `ninguem-${luciana.email}`;
    await tentativa(page, semConta, "qualquer-senha-1");
    await expect(erro(page)).toHaveText(INCORRETOS);
    await expect(page.getByLabel("E-mail")).toHaveValue(semConta);
    await expect(page.getByText(/senha (está )?errada|e-mail não/i)).toHaveCount(0);
  });

  test("six wrong passwords block the email even with the right one", async ({ page }) => {
    const luciana = await conta();
    await page.goto("/admin/login");
    const tentar = (senha: string) => tentativa(page, luciana.email, senha);
    for (let i = 1; i <= 5; i++) {
      await tentar(`senha-errada-${i}`);
      await expect(erro(page)).toHaveText(INCORRETOS);
    }
    // A sexta tentativa errada é recusada pelo bloqueio.
    await tentar("senha-errada-6");
    await expect(erro(page)).toHaveText(BLOQUEADO);
    // E a senha certa também, dentro dos 15 minutos.
    await tentar(luciana.senha);
    await expect(erro(page)).toHaveText(BLOQUEADO);
    await expect(page).toHaveURL(/\/admin\/login$/);
    await page.goto("/admin/agenda");
    await expect(page).toHaveURL(/\/admin\/login\?/);

    // Os 5 erros saem da janela de 15 minutos; o bloqueio conta da sexta tentativa e segue.
    const email = luciana.email.toLowerCase();
    await envelhecer(`login:${email}`, 16 * 60);
    await page.goto("/admin/login");
    await tentar(luciana.senha);
    await expect(erro(page)).toHaveText(BLOQUEADO);
    // Passados 15 minutos da sexta tentativa, a senha certa entra.
    await envelhecer(`bloqueio:login:${email}`, 901);
    await tentar(luciana.senha);
    await expect(page).toHaveURL(/\/admin\/agenda$/);
  });

  test("an account without a profile cannot enter", async ({ page }) => {
    const semPerfil = await conta({ semPerfil: true });
    await page.goto("/admin/login");
    await enviarLogin(page, semPerfil.email, semPerfil.senha);
    await expect(erro(page)).toHaveText(SEM_ACESSO);
    await expect(page).toHaveURL(/\/admin\/login$/);
    // A sessão do Auth foi encerrada: o painel continua fechado.
    await page.goto("/admin/agenda");
    expect(caminhoAtual(page)).toBe(loginCom("/admin/agenda"));
  });

  test("sair ends the session", async ({ page }) => {
    const luciana = await conta();
    await entrar(page, luciana);
    await page.getByRole("button", { name: "Sair" }).filter({ visible: true }).click();
    await expect(page).toHaveURL(/\/admin\/login\?motivo=saiu$/);
    await expect(aviso(page)).toHaveText(SAIU);
    await page.goto("/admin/vitrine");
    expect(caminhoAtual(page)).toBe(loginCom("/admin/vitrine"));
    expect((await page.context().cookies()).map((c) => c.name)).not.toContain("admin_sessao");
  });

  test("an outside voltar goes to the agenda", async ({ page }) => {
    const luciana = await conta();
    for (const voltar of ["https://exemplo.com/admin/leads", "//exemplo.com/admin", "/blog"]) {
      await page.context().clearCookies();
      await page.goto(loginCom(voltar));
      await enviarLogin(page, luciana.email, luciana.senha);
      await expect(page).toHaveURL(/^http:\/\/localhost:\d+\/admin\/agenda$/);
    }
  });

  test("without a session the admin goes to the login with voltar", async ({ page }) => {
    for (const caminho of ["/admin/agenda", "/admin/leads?filtro=novos", "/admin"]) {
      await page.goto(caminho);
      expect(caminhoAtual(page)).toBe(loginCom(caminho));
      await expect(page.getByRole("heading", { level: 1 })).toHaveText(/entrar no painel/i);
    }
    // As três telas de acesso abrem sem sessão.
    for (const tela of ["/admin/login", "/admin/recuperar-senha", "/admin/redefinir-senha"]) {
      await page.goto(tela);
      expect(new URL(page.url()).pathname).toBe(tela);
    }
  });

  test("every admin page has the noindex header and meta", async ({ page }) => {
    const luciana = await conta();
    const confere = async (caminho: string) => {
      const resposta = await page.goto(caminho);
      expect(resposta?.status(), caminho).toBe(200);
      expect(resposta?.headers()["x-robots-tag"], caminho).toBe("noindex, nofollow");
      await expect(page.locator('meta[name="robots"]'), caminho).toHaveAttribute(
        "content",
        "noindex, nofollow",
      );
    };
    for (const tela of ["/admin/login", "/admin/recuperar-senha", "/admin/redefinir-senha"]) {
      await confere(tela);
    }
    // O redirecionamento ao login também leva o cabeçalho.
    const redirecionamento = await page.request.get("/admin/agenda", { maxRedirects: 0 });
    expect(redirecionamento.status()).toBe(303);
    expect(redirecionamento.headers()["x-robots-tag"]).toBe("noindex, nofollow");

    await entrar(page, luciana);
    for (const secao of ["/admin/agenda", "/admin/vitrine", "/admin/leads"]) {
      await confere(secao);
    }
  });

  test("the admin loads no tool and shows no cookie notice", async ({ browser }) => {
    // Navegador sem escolha guardada: no site o aviso aparece; no painel, nunca.
    const contexto = await browser.newContext({ storageState: { cookies: [], origins: [] } });
    const page = await contexto.newPage();
    const pedidos = await interceptarFerramentas(page);
    const avisoDeCookies = page.getByRole("region", { name: "Aviso de cookies" });
    try {
      for (const tela of ["/admin/login", "/admin/recuperar-senha"]) {
        await page.goto(tela);
        await page.waitForLoadState("networkidle");
        await expect(avisoDeCookies).toHaveCount(0);
      }

      // Com tudo aceito no site, as ferramentas carregam lá...
      await page.goto("/");
      await avisoDeCookies.getByRole("button", { name: "Aceitar todos" }).click();
      await expect.poll(() => pedidos.length).toBeGreaterThan(0);

      // ...e no painel, nada: nenhum pedido ao Google nem ao Meta, nenhuma função delas.
      const luciana = await conta();
      await page.goto("/admin/login");
      pedidos.length = 0;
      await enviarLogin(page, luciana.email, luciana.senha);
      await expect(page).toHaveURL(/\/admin\/agenda$/);
      await page.reload();
      await page.getByRole("link", { name: "Vitrine" }).filter({ visible: true }).click();
      await expect(page).toHaveURL(/\/admin\/vitrine$/);
      await page.waitForLoadState("networkidle");
      await page.waitForTimeout(500);
      expect(pedidos.map((p) => p.url.href)).toEqual([]);
      expect(
        await page.evaluate(() => {
          const w = window as unknown as Record<string, unknown>;
          return [typeof w.gtag, typeof w.fbq];
        }),
      ).toEqual(["undefined", "undefined"]);
      await expect(avisoDeCookies).toHaveCount(0);
    } finally {
      await contexto.close();
    }
  });

  test("admin goes to the agenda", async ({ page }) => {
    const luciana = await conta();
    await entrar(page, luciana);
    await page.goto("/admin");
    await expect(page).toHaveURL(/\/admin\/agenda$/);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(/agenda/i);
  });

  test("the login goes to the agenda when signed in", async ({ page }) => {
    const luciana = await conta();
    await entrar(page, luciana);
    await page.goto("/admin/login");
    await expect(page).toHaveURL(/\/admin\/agenda$/);
  });

  test("robots blocks admin and the sitemap leaves it out", async ({ request }) => {
    const robots = await (await request.get("/robots.txt")).text();
    expect(robots).toMatch(/^Disallow: \/admin\/$/m);
    const sitemap = await (await request.get("/sitemap.xml")).text();
    expect(sitemap).toContain("<urlset");
    expect(sitemap).not.toContain("/admin");
  });

  test("an inactive session goes to the login with the expired message", async ({ page }) => {
    const luciana = await conta();
    await entrar(page, luciana);
    const agora = Date.now();
    // Última atividade há 2 horas e 1 minuto.
    await gravarPrazo(page, cookieDoPrazo(agora - 3 * 3600_000, agora - 121 * 60_000));
    await page.goto("/admin/vitrine");
    expect(caminhoAtual(page)).toBe(loginCom("/admin/vitrine", "expirou"));
    await expect(aviso(page)).toHaveText(EXPIROU);
    // A sessão acabou de vez: sem o cookie do prazo, nada abre.
    await page.goto("/admin/leads");
    expect(caminhoAtual(page)).toBe(loginCom("/admin/leads"));

    // Depois de entrar de novo, volta à página onde estava.
    await page.goto(loginCom("/admin/vitrine", "expirou"));
    await enviarLogin(page, luciana.email, luciana.senha);
    await expect(page).toHaveURL(/\/admin\/vitrine$/);
  });

  test("a session older than twelve hours goes to the login", async ({ page }) => {
    const luciana = await conta();
    await entrar(page, luciana);
    const agora = Date.now();
    // Uso contínuo (última atividade há 1 minuto), mas o login foi há 12 horas e 1 minuto.
    await gravarPrazo(page, cookieDoPrazo(agora - 721 * 60_000, agora - 60_000));
    await page.goto("/admin/agenda");
    expect(caminhoAtual(page)).toBe(loginCom("/admin/agenda", "expirou"));
    await expect(aviso(page)).toHaveText(EXPIROU);
  });

  test("the login and sair work without javascript", async ({ browser }) => {
    const contexto = await browser.newContext({ javaScriptEnabled: false });
    const page = await contexto.newPage();
    try {
      const luciana = await conta();
      await page.goto(loginCom("/admin/leads"));
      await enviarLogin(page, luciana.email, "senha-errada-000");
      await expect(erro(page)).toHaveText(INCORRETOS);
      await expect(page.getByLabel("E-mail")).toHaveValue(luciana.email);
      await enviarLogin(page, luciana.email, luciana.senha);
      await expect(page).toHaveURL(/\/admin\/leads$/);
      await expect(page.getByRole("heading", { level: 1 })).toHaveText(/leads/i);

      await page.getByRole("button", { name: "Sair" }).filter({ visible: true }).click();
      await expect(page).toHaveURL(/\/admin\/login\?motivo=saiu$/);
      await expect(aviso(page)).toHaveText(SAIU);
      await page.goto("/admin/agenda");
      expect(caminhoAtual(page)).toBe(loginCom("/admin/agenda"));
    } finally {
      await contexto.close();
    }
  });
});
