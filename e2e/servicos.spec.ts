import { expect, test } from "@playwright/test";

const AVALIACAO = "/servicos/avaliacao-auditiva";

test.describe("avaliacao", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(AVALIACAO);
  });

  test("avaliacao whatsapp button names the evaluation", async ({ page }) => {
    const botao = page.locator("main").getByRole("link", { name: "Tirar dúvidas no WhatsApp" });
    await expect(botao).toHaveCount(1);
    const href = await botao.getAttribute("href");
    expect(href).toMatch(/^https:\/\/wa\.me\/5567991272015\?text=/);
    const texto = new URL(href ?? "").searchParams.get("text") ?? "";
    expect(texto).toMatch(/avaliação auditiva/i);
  });

  test("avaliacao shows four questions before the final call", async ({ page }) => {
    const perguntas = page.locator("main [data-accordion] summary");
    await expect(perguntas).toHaveCount(4);
    await expect(perguntas.first()).toContainText("Como me preparar para a avaliação?");
    // O acordeão vem antes da chamada final, que é a última seção.
    const ordem = await page.evaluate(() => {
      const faq = document.querySelector("main [data-accordion]");
      const chamada = document.querySelector("main [data-servico-chamada]");
      const ultima = document.querySelector("main > section:last-of-type");
      return {
        antes: !!faq && !!chamada && !!(faq.compareDocumentPosition(chamada) & 4),
        chamadaPorUltimo: chamada === ultima,
      };
    });
    expect(ordem).toEqual({ antes: true, chamadaPorUltimo: true });
  });

  test("avaliacao final button goes to agendar with tipo avaliacao", async ({ page }) => {
    const chamada = page.locator("main [data-servico-chamada]");
    await expect(chamada.getByRole("link", { name: "Escolher dia e horário" })).toHaveAttribute(
      "href",
      "/agendar?tipo=avaliacao",
    );
  });

  test("avaliacao teleconsulta reads para todo o MS", async ({ page }) => {
    const cartao = page.locator("li", { has: page.getByRole("heading", { name: "Teleconsulta" }) });
    await expect(cartao).toContainText("Orientação e acompanhamento a distância para todo o MS.");
    await expect(cartao).not.toContainText(/outras cidades/i);
  });
});
