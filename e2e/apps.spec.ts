import { expect, test } from "@playwright/test";
import { serviceClient } from "./db";

/** Apps e acessórios (AP-05). O esperado vem do banco: itens ativos e modelos ativos ligados. */
async function itensEsperados() {
  const { data, error } = await serviceClient()
    .from("apps_accessories")
    .select("slug, name, description, model_apps (hearing_aid_models (slug, name, is_active))")
    .eq("is_active", true);
  if (error) throw error;
  return data.map((item) => ({
    slug: item.slug,
    name: item.name,
    description: item.description,
    models: item.model_apps
      .map((link) => link.hearing_aid_models)
      .filter((m) => m !== null && m.is_active)
      .map((m) => ({ slug: m!.slug, name: m!.name })),
  }));
}

test.describe("apps page", () => {
  test("apps page lists every active item with its compatible models", async ({ page }) => {
    const itens = await itensEsperados();
    expect(itens.length).toBeGreaterThan(0);
    expect(itens.some((i) => i.models.length > 0)).toBe(true);

    await page.goto("/aparelhos-auditivos/apps-e-acessorios");
    await expect(page.locator("[data-app]")).toHaveCount(itens.length);
    for (const item of itens) {
      const cartao = page.locator(`[data-app="${item.slug}"]`);
      await expect(cartao.getByRole("heading", { level: 2 })).toHaveText(item.name);
      await expect(cartao.getByText(item.description, { exact: true })).toBeVisible();
      const links = cartao.locator("[data-compativeis] a");
      await expect(links).toHaveCount(item.models.length);
      for (const m of item.models) {
        await expect(cartao.getByRole("link", { name: m.name, exact: true })).toHaveAttribute(
          "href",
          `/aparelhos-auditivos/${m.slug}`,
        );
      }
    }
  });

  test("apps page ends with the scheduling button", async ({ page }) => {
    await page.goto("/aparelhos-auditivos/apps-e-acessorios");
    const ultima = page.locator("main > *").last();
    const botao = ultima.getByRole("link", { name: "Agende sua avaliação auditiva" });
    await expect(botao).toBeVisible();
    await expect(botao).toHaveAttribute("href", "/agendar?tipo=avaliacao-auditiva");
  });
});
