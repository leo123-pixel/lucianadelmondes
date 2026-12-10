import { expect, test, type Page } from "@playwright/test";

/** Estado "expandido" que a árvore de acessibilidade do Chromium expõe para a pergunta. */
async function expandido(page: Page, pergunta: string) {
  const cdp = await page.context().newCDPSession(page);
  const { nodes } = (await cdp.send("Accessibility.getFullAXTree")) as {
    nodes: Array<{
      name?: { value?: string };
      role?: { value?: string };
      properties?: Array<{ name: string; value: { value?: unknown } }>;
    }>;
  };
  const no = nodes.find((n) => n.name?.value === pergunta && n.role?.value !== "StaticText");
  await cdp.detach();
  return no?.properties?.find((p) => p.name === "expanded")?.value.value;
}

test.describe("duvidas", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/duvidas");
  });

  test("duvidas accordion toggles with click enter and space", async ({ page }) => {
    const perguntas = page.locator("main [data-accordion] summary");
    const total = await perguntas.count();
    expect(total).toBeGreaterThanOrEqual(10);
    expect(total).toBeLessThanOrEqual(14);

    const pergunta = "Os aparelhos têm garantia?";
    const item = page.locator("main details").filter({ hasText: pergunta });
    const summary = item.locator("summary");
    const resposta = item.locator("summary + div");
    await expect(resposta).toContainText("garantia");
    await expect(resposta).toBeHidden();
    expect(await expandido(page, pergunta)).toBe(false);

    await summary.click();
    await expect(resposta).toBeVisible();
    expect(await expandido(page, pergunta)).toBe(true);

    await summary.press("Enter");
    await expect(resposta).toBeHidden();
    expect(await expandido(page, pergunta)).toBe(false);

    await summary.press(" ");
    await expect(resposta).toBeVisible();
    expect(await expandido(page, pergunta)).toBe(true);
  });

  test("duvidas ends with the cta and whatsapp", async ({ page }) => {
    const ultima = page.locator("main > section").last();
    await expect(
      ultima.getByRole("link", { name: "Agende sua avaliação auditiva" }),
    ).toHaveAttribute("href", "/agendar");
    await expect(ultima.getByRole("link", { name: /WhatsApp/ })).toHaveAttribute(
      "href",
      /^https:\/\/wa\.me\/5567991272015\?text=/,
    );
  });
});
