import { expect, test } from "@playwright/test";

const LP = "/lp/avaliacao-auditiva";
const IDENTIFICATION =
  "Plenitude Centro Auditivo · CNPJ 66.299.768/0001-16 · Luciana Delmondes, Fonoaudióloga";

test.describe("landing", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(LP);
  });

  test("landing has logo phone and identification without menu", async ({ page }) => {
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
    await expect(footer.getByRole("link", { name: "Política de privacidade" })).toHaveAttribute(
      "href",
      "/privacidade",
    );
  });

  test("landing scheduling card goes to agendar", async ({ page }) => {
    const cartao = page.locator("main [data-agendamento]");
    await expect(cartao.getByRole("heading", { name: "Escolha um horário" })).toBeVisible();
    await expect(cartao).toContainText("Avaliação · 40 min");
    await expect(cartao.getByRole("link", { name: "Escolher dia e horário" })).toHaveAttribute(
      "href",
      "/agendar?tipo=avaliacao-auditiva",
    );
  });

  test("landing links only to scheduling phone and privacy", async ({ page }) => {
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
  });

  test("landing shows the floating whatsapp button", async ({ page }) => {
    const whatsapp = page.locator("[data-whatsapp]");
    await expect(whatsapp).toHaveCount(1);
    await expect(whatsapp).toBeVisible();
    await expect(whatsapp).toHaveAccessibleName("Conversar no WhatsApp");
    await expect(whatsapp).toHaveAttribute("href", /^https:\/\/wa\.me\/5567991272015\?text=/);
  });

  test("landing last button reads agendar minha avaliação", async ({ page }) => {
    const ultimo = page.locator("main a").last();
    await expect(ultimo).toHaveText("Agendar minha avaliação");
    await expect(ultimo).toHaveAttribute("href", "/agendar?tipo=avaliacao-auditiva");
  });
});
