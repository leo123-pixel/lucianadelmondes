import { type Browser, expect, type Page, test } from "@playwright/test";
import { inicioDaSemana } from "../src/lib/admin/leads/lead";
import { formatTime } from "../src/lib/booking/timezone";
import { formatarDataComAno } from "../src/lib/admin/agenda/periodo";
import type { ContaDeTeste } from "./admin";
import { abrirPainel, apagarContas } from "./agenda-admin";
import {
  clearRateLimits,
  deleteLeads,
  leadsByWhatsapp,
  modelBySlug,
  serviceClient,
  testIp,
  testWhatsapp,
} from "./db";
import { larguraExtra, medir, violacoes } from "./medidas";
import { apagarBuscas, enderecoDosAvisos, testWord } from "./mailpit";

/**
 * Os leads do painel no navegador (E9, VL-04). Um de cada vez: as páginas contam linhas que
 * outro teste daqui mudaria. Os leads dos testes de lista têm data no futuro, para ficarem
 * antes dos que outros arquivos gravam ao mesmo tempo.
 */
test.describe.configure({ mode: "default" });

const LEADS = "/admin/leads";

const FOTO = ".specs/features/e09-admin-vitrine-leads/captures/admin-leads.running.png";

const contas: ContaDeTeste[] = [];
const whatsapps: string[] = [];

test.afterEach(async () => {
  await deleteLeads(whatsapps.splice(0));
  await apagarContas(contas.splice(0));
});

async function abrir(
  browser: Browser,
  opts: { semJs?: boolean; viewport?: { width: number; height: number } } = {},
) {
  const { page } = await abrirPainel(browser, { contas, ...opts });
  await page.goto(LEADS);
  return page;
}

/** Um lead por nome, do mais antigo ao mais novo, um minuto entre eles, a partir de `quando`. */
async function criarLeads(
  nomes: string[],
  extra: { source?: string; utm?: Record<string, string>; model_id?: string | null } = {},
  quando = Date.now() + 365 * 86_400_000,
) {
  const linhas = nomes.map((name, i) => ({
    name,
    whatsapp: testWhatsapp(),
    source: "vitrine",
    consent_at: new Date().toISOString(),
    consent_version: "e2e",
    ...extra,
    created_at: new Date(quando + i * 60_000).toISOString(),
  }));
  whatsapps.push(...linhas.map((l) => l.whatsapp));
  const { error } = await serviceClient().from("leads").insert(linhas);
  if (error) throw error;
  return linhas;
}

const cartao = (page: Page) => page.getByRole("region", { name: "Leads de aparelho" });
const linhas = (page: Page) => cartao(page).getByRole("row");
const linha = (page: Page, nome: string) => linhas(page).filter({ hasText: nome });

test.describe("admin leads", () => {
  test("lists from the newest to the oldest", async ({ browser }) => {
    const serene = await modelBySlug("beltone-serene");
    // A imagem que o verificador compara com a captura.
    const exemplos = [
      await criarLeads(["Ana R."], { source: "lp_aparelhos" }, Date.now()),
      await criarLeads(["João P."], { utm: { utm_source: "google" } }, Date.now()),
      await criarLeads(
        ["Maria S."],
        { utm: { utm_source: "instagram" }, model_id: serene.id },
        Date.now(),
      ),
    ].flat();
    const db = serviceClient();
    await db
      .from("leads")
      .update({ status: "avaliacao_agendada" })
      .eq("whatsapp", exemplos[0].whatsapp);
    await db.from("leads").update({ status: "em_contato" }).eq("whatsapp", exemplos[1].whatsapp);
    const tela = await abrir(browser);
    await tela.setViewportSize({ width: 1440, height: 1000 });
    await expect(linha(tela, "Maria S.")).toBeVisible();
    await tela.evaluate(() => document.fonts.ready);
    await tela.screenshot({ path: FOTO });

    const palavra = testWord();
    const nomes = ["Um", "Dois", "Tres"].map((n) => `${n} ${palavra}`);
    await criarLeads(nomes);
    const page = await abrir(browser);
    const vistos = await linha(page, palavra).allInnerTexts();
    expect(vistos.map((t) => nomes.find((n) => t.includes(n)))).toEqual([...nomes].reverse());
  });

  test("a lead sent from the site shows source model and time", async ({ browser, page: site }) => {
    const ip = testIp();
    await site.setExtraHTTPHeaders({ "x-forwarded-for": ip });
    const palavra = testWord();
    const nome = `Carla ${palavra}`;
    const whatsapp = testWhatsapp();
    whatsapps.push(whatsapp);
    try {
      const modelo = await modelBySlug("beltone-serene");
      await site.goto(`/aparelhos-auditivos/${modelo.slug}?utm_source=instagram`);
      const form = site.locator('[data-lead="formulario"]');
      await form.getByLabel("Nome").fill(nome);
      await form.getByLabel("WhatsApp").fill(whatsapp);
      await form.getByRole("checkbox").check();
      await form.getByRole("button", { name: "Quero conhecer este aparelho" }).click();
      await expect(site.getByRole("status")).toContainText("Recebemos seu contato.");
      const [gravado] = await leadsByWhatsapp(whatsapp);

      const page = await abrir(browser);
      const l = linha(page, nome);
      for (const texto of [
        modelo.name,
        "Instagram",
        "Novo",
        `(67) 9····-${whatsapp.slice(-4)}`,
        `${formatarDataComAno(gravado.created_at)} ${formatTime(gravado.created_at)}`,
      ])
        await expect(l).toContainText(texto);
      expect(await page.content()).not.toContain(`>${whatsapp}<`);
    } finally {
      await clearRateLimits(`lead:${ip}`);
      await apagarBuscas([`to:${await enderecoDosAvisos()} ${palavra}`]);
    }
  });

  test("counts the leads of the week", async ({ browser }) => {
    const semana = inicioDaSemana(new Date()).getTime();
    const contar = async () => {
      const { count, error } = await serviceClient()
        .from("leads")
        .select("id", { count: "exact", head: true })
        .gte("created_at", new Date(semana).toISOString());
      if (error) throw error;
      return count === 1 ? "1 novo esta semana" : `${count} novos esta semana`;
    };
    await criarLeads(["Antes Da Semana"], {}, semana - 60_000);
    await criarLeads(["Primeiro Da Semana"], {}, semana);
    const page = await abrir(browser);
    // Outros arquivos gravam leads ao mesmo tempo: lê de novo até a tela e o banco baterem.
    await expect(async () => {
      const antes = await contar();
      await page.reload();
      expect(await contar()).toBe(antes);
      await expect(cartao(page).getByText(antes)).toBeVisible({ timeout: 1000 });
    }).toPass({ timeout: 20_000 });
  });

  test("whatsapp opens the conversation", async ({ browser }) => {
    const nome = `Maria ${testWord()}`;
    const [{ whatsapp }] = await criarLeads([nome]);
    const page = await abrir(browser);
    // Nada sai para o WhatsApp de verdade.
    await page.context().route("https://wa.me/**", (rota) => rota.fulfill({ body: "conversa" }));
    const [conversa] = await Promise.all([
      page.waitForEvent("popup"),
      linha(page, nome).getByRole("link").click(),
    ]);
    await expect(conversa).toHaveURL(`https://wa.me/55${whatsapp}`);
  });

  test("51 leads take two pages", async ({ browser }) => {
    const palavra = testWord();
    await criarLeads(Array.from({ length: 51 }, (_, i) => `Pessoa ${i + 1} ${palavra}`));
    const page = await abrir(browser);
    await expect(linha(page, palavra)).toHaveCount(50);
    await expect(linhas(page)).toHaveCount(51);
    await expect(page.getByRole("link", { name: "Anteriores" })).toHaveCount(0);
    await page.getByRole("link", { name: "Próximos" }).click();
    await expect(page).toHaveURL(/\?pagina=2$/);
    await expect(linha(page, palavra)).toHaveCount(1);
    await expect(linha(page, palavra)).toContainText(`Pessoa 1 ${palavra}`);
    await page.getByRole("link", { name: "Anteriores" }).click();
    await expect(linha(page, palavra)).toHaveCount(50);
    // Uma página que não existe mostra a última.
    await page.goto(`${LEADS}?pagina=900`);
    await expect(page.getByRole("link", { name: "Próximos" })).toHaveCount(0);
    await expect(page.getByRole("link", { name: "Anteriores" })).toBeVisible();
  });

  test("without an account goes to the login", async ({ page }) => {
    const nome = `Sigilo ${testWord()}`;
    await criarLeads([nome]);
    const resposta = await page.request.get(LEADS);
    expect(await resposta.text()).not.toContain(nome);
    await page.goto(LEADS);
    await expect(page).toHaveURL(/\/admin\/login\?voltar=/);
  });

  test("fits 360 px without side scroll", async ({ browser }) => {
    const palavra = testWord();
    const longo = `Maximiliana Aparecida dos Santos Albuquerque ${palavra}`;
    const [lead] = await criarLeads([longo], { source: "vitrine_modelo" });
    const page = await abrir(browser);
    for (const width of [360, 1023, 1024, 1366, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      expect(await larguraExtra(page), `${width}`).toBeLessThanOrEqual(0);
      const l = linha(page, palavra);
      for (const texto of [
        longo,
        `(67) 9····-${lead.whatsapp.slice(-4)}`,
        "Sem modelo",
        "Página do modelo",
        `${formatarDataComAno(lead.created_at)} ${formatTime(lead.created_at)}`,
        "Novo",
        "WhatsApp",
      ]) {
        const parte = l.getByText(texto).last();
        await expect(parte).toBeVisible();
        const caixa = (await parte.boundingBox())!;
        expect(caixa.x + caixa.width, `${texto} ${width}`).toBeLessThanOrEqual(width);
      }
    }
  });

  test("the list works without javascript", async ({ browser }) => {
    const palavra = testWord();
    await criarLeads(Array.from({ length: 51 }, (_, i) => `Pessoa ${i + 1} ${palavra}`));
    const page = await abrir(browser, { semJs: true });
    await expect(linha(page, palavra)).toHaveCount(50);
    await page.getByRole("link", { name: "Próximos" }).click();
    await expect(linha(page, palavra)).toHaveCount(1);
  });

  test("has no axe violations 44 px targets and 18 px text", async ({ browser }) => {
    await criarLeads([`Maria ${testWord()}`]);
    const page = await abrir(browser);
    for (const width of [1440, 360]) {
      await page.setViewportSize({ width, height: 1000 });
      await page.reload();
      expect(await medir(page), `${width}`).toEqual({ alvos: [], textos: [] });
      expect((await violacoes(page)).violations, `${width}`).toEqual([]);
    }
  });
});
