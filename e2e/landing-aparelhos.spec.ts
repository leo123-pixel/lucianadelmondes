import { expect, test } from "@playwright/test";
import {
  clearRateLimits,
  deleteLeads,
  leadsByWhatsapp,
  serviceClient,
  testIp,
  testWhatsapp,
} from "./db";

/** Landing de aparelhos (AP-06). */
const LP = "/lp/aparelhos-auditivos";
const IDENTIFICATION =
  "Plenitude Centro Auditivo · CNPJ 66.299.768/0001-16 · Luciana Delmondes, Fonoaudióloga";
const CONFIRMACAO = "Recebemos seu contato. A Plenitude vai falar com você pelo WhatsApp.";

test.describe("landing aparelhos", () => {
  test("landing aparelhos uses the landing layout", async ({ page }) => {
    await page.goto(LP);
    const header = page.getByRole("banner");
    await expect(header.locator("[data-logo]")).toBeVisible();
    await expect(header.getByRole("link", { name: "(67) 99127-2015" })).toHaveAttribute(
      "href",
      "tel:+5567991272015",
    );
    await expect(page.getByRole("navigation")).toHaveCount(0);
    await expect(page.getByRole("button", { name: /menu/i })).toHaveCount(0);
    const footer = page.getByRole("contentinfo");
    await expect(footer).toContainText(`${IDENTIFICATION} · Política de privacidade`);
    await expect(footer.getByRole("link")).toHaveCount(1);
    const whatsapp = page.locator("[data-whatsapp]");
    await expect(whatsapp).toHaveCount(1);
    await expect(whatsapp).toBeVisible();
    await expect(whatsapp).toHaveAttribute("href", /^https:\/\/wa\.me\/5567991272015\?text=/);
  });

  test("landing aparelhos shows the featured models", async ({ page }) => {
    const { data, error } = await serviceClient()
      .from("hearing_aid_models")
      .select("name")
      .eq("is_active", true)
      .eq("is_featured", true)
      .order("sort_order");
    expect(error).toBeNull();
    expect(data?.length).toBeGreaterThan(0);
    await page.goto(LP);
    await expect(page.locator('[data-lp-section="modelos"] h3')).toHaveText(
      (data ?? []).map((m) => m.name),
    );
  });

  test("landing aparelhos links only to scheduling privacy phone and whatsapp", async ({
    page,
  }) => {
    await page.goto(LP);
    const hrefs = await page
      .locator("a[href]")
      .evaluateAll((links) => links.map((a) => a.getAttribute("href") ?? ""));
    expect(hrefs.length).toBeGreaterThan(0);
    const fora = hrefs.filter(
      (href) =>
        !/^\/agendar(\?|$)/.test(href) &&
        !href.startsWith("tel:") &&
        !href.startsWith("https://wa.me/") &&
        href !== "/privacidade",
    );
    expect(fora).toEqual([]);
    await expect(page.locator("form").getByRole("link")).toHaveAttribute("href", "/privacidade");
  });

  test("landing aparelhos last button goes to agendar", async ({ page }) => {
    await page.goto(LP);
    const ultimo = page.locator("main").locator("a[href], button").last();
    await expect(ultimo).toHaveText("Agende sua avaliação auditiva");
    await expect(ultimo).toHaveAttribute("href", "/agendar?tipo=avaliacao-auditiva");
  });

  test.describe("lead", () => {
    const ip = testIp();
    const whatsapp = testWhatsapp();
    test.use({ extraHTTPHeaders: { "x-forwarded-for": ip } });
    test.afterAll(async () => {
      await deleteLeads([whatsapp]);
      await clearRateLimits(`lead:${ip}`);
    });

    test("landing aparelhos saves leads with source lp_aparelhos", async ({ page }) => {
      const { data: modelo } = await serviceClient()
        .from("hearing_aid_models")
        .select("id, name")
        .eq("slug", "beltone-rely")
        .single();
      expect(modelo).not.toBeNull();

      await page.goto(`${LP}?utm_source=anuncio`);
      const form = page.locator('[data-lead="formulario"]');
      const escolha = form.getByLabel("Aparelho de interesse");
      await expect(escolha).toHaveValue("");
      await escolha.selectOption({ label: modelo?.name ?? "" });
      await form.getByLabel("Nome").fill("Teste Landing");
      await form.getByLabel("WhatsApp").fill(whatsapp);
      await form.getByRole("checkbox").check();
      await form.getByRole("button", { name: "Enviar meu contato" }).click();
      await expect(page.getByRole("status")).toHaveText(CONFIRMACAO);

      const leads = await leadsByWhatsapp(whatsapp);
      expect(leads).toHaveLength(1);
      expect(leads[0]).toMatchObject({
        source: "lp_aparelhos",
        model_id: modelo?.id,
        page_path: LP,
        utm: { utm_source: "anuncio" },
        status: "novo",
      });
    });
  });
});
