import { expect, test } from "@playwright/test";

test.describe("design-system", () => {
  test("page opens with 200 when the flag is on", async ({ page }) => {
    const response = await page.goto("/design-system");
    expect(response?.status()).toBe(200);
    await expect(page.getByRole("heading", { level: 2, name: "Paleta" })).toBeVisible();
    await expect(page.locator("[data-token]")).toHaveCount(7);
  });

  test("page shows every E1 component on dark and light surfaces", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/design-system");

    // Header e Footer.
    const header = page.getByRole("banner");
    await expect(header.getByRole("navigation", { name: "Principal" })).toBeVisible();
    await expect(
      header.getByRole("button", { name: "A+, aumentar o tamanho do texto" }),
    ).toBeVisible();
    const footer = page.getByRole("contentinfo");
    await expect(footer.locator("[data-identificacao]")).toContainText(
      "Plenitude Centro Auditivo · CNPJ 66.299.768/0001-16 · Luciana Delmondes, Fonoaudióloga",
    );
    await expect(footer.locator("[data-beltone-block]")).toBeVisible();

    // Botões nas três variantes.
    const main = page.getByRole("main");
    for (const variant of ["primary", "outline", "link"]) {
      await expect(main.locator(`[data-variant="${variant}"]`).first()).toBeVisible();
    }

    // Cartões nos três tons, eyebrow, assinatura e conteúdo.
    for (const tone of ["light", "dark"]) {
      await expect(main.locator(`[data-card-queixa][data-tone="${tone}"]`).first()).toBeVisible();
    }
    await expect(main.locator('[data-card-servico="destaque"] [data-destaque]')).toBeVisible();
    await expect(main.locator('[data-card-servico="comum"]')).toHaveCount(2);
    await expect(main.locator("[data-fio-dourado]").first()).toBeAttached();
    await expect(main.locator("[data-assinatura]")).toHaveCount(1);
    await expect(main.locator("[data-audiograma]")).toBeVisible();
    await expect(main.getByRole("link", { name: /Quero conhecer/ })).toHaveCount(3);
    await expect(main.locator("[data-selo-beltone]")).toBeVisible();
    await expect(main.locator("[data-faixa-queixas]")).toBeVisible();
    await expect(main.locator(".reveal").first()).toBeAttached();

    // As duas superfícies.
    await expect(main.locator('section[data-surface="dark"]').first()).toBeVisible();
    await expect(main.locator('section[data-surface="light"]').first()).toBeVisible();

    // WhatsApp flutuante.
    await expect(page.getByRole("link", { name: "Conversar no WhatsApp" }).last()).toHaveAttribute(
      "href",
      /^https:\/\/wa\.me\/5567991272015\?text=/,
    );
  });
});
