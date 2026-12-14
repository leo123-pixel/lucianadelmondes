import { expect, type Page, test } from "@playwright/test";
import { DEFAULT_WHATSAPP_MESSAGE } from "../src/content/whatsapp";
import {
  clearRateLimits,
  deleteLeads,
  leadsByWhatsapp,
  modelBySlug,
  serviceClient,
  testIp,
  testWhatsapp,
} from "./db";

/** Página do modelo (AP-03) e o formulário de lead nela (AP-04). */
const AVISO =
  "A indicação do aparelho depende da avaliação auditiva e da adaptação com a fonoaudióloga.";
const CONFIRMACAO = "Recebemos seu contato. A Plenitude vai falar com você pelo WhatsApp.";
const LIMITE = "Muitas tentativas. Tente de novo mais tarde ou fale conosco pelo WhatsApp.";
const SLUG = "beltone-serene";

async function activeModels() {
  const { data, error } = await serviceClient()
    .from("hearing_aid_models")
    .select("slug, name")
    .eq("is_active", true)
    .order("sort_order");
  if (error) throw error;
  return data;
}

/** O texto da mensagem de um link `wa.me`. */
function waText(href: string | null): string {
  expect(href).toMatch(/^https:\/\/wa\.me\/\d+\?text=/);
  return new URL(href ?? "").searchParams.get("text") ?? "";
}

async function preencherLead(page: Page, whatsapp: string) {
  const form = page.locator('[data-lead="formulario"]');
  await form.getByLabel("Nome").fill("Teste Automático");
  await form.getByLabel("WhatsApp").fill(whatsapp);
  await form.getByRole("checkbox").check();
  await form.getByRole("button", { name: "Quero conhecer este aparelho" }).click();
}

test.describe("model page", () => {
  test("model page answers 404 for an inactive or unknown slug", async ({ page }) => {
    const slug = `modelo-inativo-${Date.now()}`;
    const db = serviceClient();
    const { error } = await db.from("hearing_aid_models").insert({
      name: "Modelo Inativo de Teste",
      slug,
      summary: "Só para o teste do 404.",
      is_active: false,
      sort_order: 999,
    });
    expect(error).toBeNull();
    try {
      for (const caminho of [slug, "modelo-que-nao-existe"]) {
        const resposta = await page.goto(`/aparelhos-auditivos/${caminho}`);
        expect(resposta?.status()).toBe(404);
        await expect(page.getByRole("heading", { level: 1 })).toHaveText("Página não encontrada");
        await expect(page.getByText("Modelo Inativo de Teste")).toHaveCount(0);
      }
      const ativo = await page.goto(`/aparelhos-auditivos/${SLUG}`);
      expect(ativo?.status()).toBe(200);
    } finally {
      await db.from("hearing_aid_models").delete().eq("slug", slug);
    }
  });

  test("model page 404 shows the home link and the floating whatsapp", async ({ page }) => {
    const resposta = await page.goto("/aparelhos-auditivos/modelo-que-nao-existe");
    expect(resposta?.status()).toBe(404);
    await expect(page.getByRole("link", { name: "Voltar para o início" })).toHaveAttribute(
      "href",
      "/",
    );
    const flutuante = page.locator("[data-whatsapp]");
    await expect(flutuante).toHaveCount(1);
    await expect(flutuante).toBeVisible();
    expect(waText(await flutuante.getAttribute("href"))).toBe(DEFAULT_WHATSAPP_MESSAGE);
  });

  test("model page shows the indication notice on every active model", async ({ page }) => {
    const modelos = await activeModels();
    expect(modelos.length).toBeGreaterThan(0);
    for (const m of modelos) {
      const resposta = await page.goto(`/aparelhos-auditivos/${m.slug}`);
      expect(resposta?.status()).toBe(200);
      await expect(page.getByRole("heading", { level: 1 })).toHaveText(m.name);
      await expect(page.getByText(AVISO, { exact: true })).toBeVisible();
    }
  });

  test("model page scheduling button carries the model slug", async ({ page }) => {
    await page.goto(`/aparelhos-auditivos/${SLUG}`);
    const botao = page
      .locator('[aria-labelledby="modelo-titulo"]')
      .getByRole("link", { name: "Agende sua avaliação auditiva" });
    await expect(botao).toHaveAttribute("href", `/agendar?tipo=avaliacao-auditiva&modelo=${SLUG}`);
  });

  test("model page scheduling link opens agendar with the evaluation chosen", async ({ page }) => {
    await page.goto(`/aparelhos-auditivos/${SLUG}`);
    await page
      .locator('[aria-labelledby="modelo-titulo"]')
      .getByRole("link", { name: "Agende sua avaliação auditiva" })
      .click();
    await expect(page).toHaveURL(new RegExp(`/agendar\\?tipo=avaliacao-auditiva&modelo=${SLUG}$`));
    await expect(page.getByRole("radio", { name: /Avaliação auditiva/ })).toBeChecked();
  });

  test("model page quero conhecer opens whatsapp with the model name", async ({ page }) => {
    const { name } = await modelBySlug(SLUG);
    await page.goto(`/aparelhos-auditivos/${SLUG}`);
    const link = page.getByRole("link", { name: "Quero conhecer este aparelho" });
    await expect(link).toHaveCount(1);
    expect(waText(await link.getAttribute("href"))).toContain(name);
  });

  test("model page floating whatsapp message names the model", async ({ page }) => {
    for (const m of await activeModels()) {
      await page.goto(`/aparelhos-auditivos/${m.slug}`);
      const flutuante = page.locator("[data-whatsapp]");
      await expect(flutuante).toHaveCount(1);
      await expect(flutuante).toBeVisible();
      expect(waText(await flutuante.getAttribute("href"))).toContain(m.name);
    }
  });

  test("model page breadcrumb links inicio and aparelhos", async ({ page }) => {
    const { name } = await modelBySlug(SLUG);
    await page.goto(`/aparelhos-auditivos/${SLUG}`);
    const trilha = page.getByRole("navigation", { name: "Você está em" });
    await expect(trilha.getByRole("listitem").filter({ hasNotText: "/" })).toHaveText([
      "Início",
      "Aparelhos auditivos",
      name,
    ]);
    await expect(trilha.getByRole("link", { name: "Início" })).toHaveAttribute("href", "/");
    await expect(trilha.getByRole("link", { name: "Aparelhos auditivos" })).toHaveAttribute(
      "href",
      "/aparelhos-auditivos",
    );
    await expect(trilha.getByRole("link", { name })).toHaveCount(0);
    await expect(trilha.getByText(name)).toHaveAttribute("aria-current", "page");
  });
});

test.describe("lead form", () => {
  const usados: string[] = [];
  const ipLimite = testIp();
  const ipSemScript = testIp();
  test.afterAll(async () => {
    if (usados.length) await deleteLeads(usados);
    await clearRateLimits(`lead:${ipLimite}`);
    await clearRateLimits(`lead:${ipSemScript}`);
  });

  test.describe("rate limit", () => {
    test.use({ extraHTTPHeaders: { "x-forwarded-for": ipLimite } });

    test("lead form refuses the sixth send within an hour", async ({ page }) => {
      for (let envio = 1; envio <= 6; envio++) {
        const whatsapp = testWhatsapp();
        usados.push(whatsapp);
        await page.goto(`/aparelhos-auditivos/${SLUG}`);
        await preencherLead(page, whatsapp);
        if (envio <= 5) {
          await expect(page.getByRole("status")).toHaveText(CONFIRMACAO);
          expect(await leadsByWhatsapp(whatsapp)).toHaveLength(1);
        } else {
          await expect(page.getByRole("alert").filter({ hasText: LIMITE })).toBeVisible();
          await expect(page.getByText(CONFIRMACAO)).toHaveCount(0);
          expect(await leadsByWhatsapp(whatsapp)).toHaveLength(0);
        }
      }
    });
  });

  test("lead form keeps one lead when the same whatsapp sends at the same time", async ({
    browser,
  }) => {
    const whatsapp = testWhatsapp();
    usados.push(whatsapp);
    const ip = testIp();
    try {
      const paginas = await Promise.all(
        Array.from({ length: 4 }, async () => {
          const contexto = await browser.newContext({
            javaScriptEnabled: false,
            extraHTTPHeaders: { "x-forwarded-for": ip },
          });
          const pagina = await contexto.newPage();
          await pagina.goto(`/aparelhos-auditivos/${SLUG}`);
          const form = pagina.locator('[data-lead="formulario"]');
          await form.getByLabel("Nome").fill("Teste Simultâneo");
          await form.getByLabel("WhatsApp").fill(whatsapp);
          await form.getByRole("checkbox").check();
          return pagina;
        }),
      );
      // Os quatro envios saem juntos; cada um recebe a mesma confirmação.
      await Promise.all(
        paginas.map((p) =>
          p
            .locator('[data-lead="formulario"]')
            .getByRole("button", { name: "Quero conhecer este aparelho" })
            .click(),
        ),
      );
      for (const p of paginas) await expect(p.getByText(CONFIRMACAO)).toBeVisible();
      expect(await leadsByWhatsapp(whatsapp)).toHaveLength(1);
      await Promise.all(paginas.map((p) => p.context().close()));
    } finally {
      await clearRateLimits(`lead:${ip}`);
    }
  });

  test.describe("without javascript", () => {
    test.use({ javaScriptEnabled: false, extraHTTPHeaders: { "x-forwarded-for": ipSemScript } });

    test("lead form saves a lead without javascript", async ({ page }) => {
      const whatsapp = testWhatsapp();
      usados.push(whatsapp);
      const modelo = await modelBySlug(SLUG);
      const antes = Date.now();
      await page.goto(`/aparelhos-auditivos/${SLUG}?utm_source=e2e&utm_campaign=vitrine`);
      const form = page.locator('[data-lead="formulario"]');
      await form.getByLabel("Nome").fill("Teste Sem Script");
      await form.getByLabel("WhatsApp").fill(`(${whatsapp.slice(0, 2)}) ${whatsapp.slice(2)}`);
      await expect(form.getByLabel("Aparelho de interesse")).toHaveValue(modelo.id);
      await form.getByRole("checkbox").check();
      await form.getByRole("button", { name: "Quero conhecer este aparelho" }).click();
      await expect(page.getByText(CONFIRMACAO)).toBeVisible();

      const leads = await leadsByWhatsapp(whatsapp);
      expect(leads).toHaveLength(1);
      const [lead] = leads;
      expect(lead).toMatchObject({
        name: "Teste Sem Script",
        whatsapp,
        model_id: modelo.id,
        source: "vitrine_modelo",
        page_path: `/aparelhos-auditivos/${SLUG}`,
        utm: { utm_source: "e2e", utm_campaign: "vitrine" },
        status: "novo",
        consent_version: "2026-12-10",
      });
      expect(new Date(lead?.consent_at ?? 0).getTime()).toBeGreaterThan(antes - 60_000);
    });
  });
});
