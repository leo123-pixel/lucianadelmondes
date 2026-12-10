import { expect, test } from "@playwright/test";

/** Marcas da primeira pessoa (a voz da Luciana). */
const PRIMEIRA_PESSOA = /\b(eu|meu|minha|meus|minhas|escolhi|comigo)\b/i;

test.describe("a clinica", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/a-clinica");
  });

  test("a clinica uses the first person only in the founder section", async ({ page }) => {
    const founder = page.locator("main [data-founder]");
    await expect(founder).toHaveCount(1);
    await expect(founder).toContainText("escolhi dedicar minha vida profissional");
    await expect(founder).toContainText("Eu avalio a sua audição");
    // O resto da página, cabeçalho e rodapé incluídos, fala como clínica.
    const fora = await page.evaluate(() => {
      const clone = document.body.cloneNode(true) as HTMLElement;
      clone
        .querySelectorAll("[data-founder], script, style, template")
        .forEach((el) => el.remove());
      return clone.textContent ?? "";
    });
    expect(fora).toContain("Ouça a vida em plenitude");
    expect(fora.match(PRIMEIRA_PESSOA)).toBeNull();
  });

  test("a clinica timeline shows 2001 senac and hoje without audibel", async ({ page }) => {
    const marcos = page.locator("[data-linha-do-tempo] > li h3");
    await expect(marcos).toHaveText(["2001", "SENAC", "Hoje"], { ignoreCase: true });
    const main = page.locator("main");
    await expect(main).not.toContainText(/audibel/i);
    await expect(main).not.toContainText(/palestra/i);
    await expect(main).not.toContainText(/empresas/i);
  });

  test("a clinica links the beltone card and the landline", async ({ page }) => {
    const beltone = page.locator("li", {
      has: page.getByRole("heading", { name: "Representante oficial Beltone" }),
    });
    await expect(beltone.getByRole("link", { name: /Ver aparelhos/ })).toHaveAttribute(
      "href",
      "/aparelhos-auditivos",
    );
    const onde = page.locator("li", { has: page.getByRole("heading", { name: "Onde estamos" }) });
    await expect(onde).toContainText("Rua da Paz, 468, Jardim dos Estados, Campo Grande/MS");
    await expect(onde).toContainText("CEP 79020-250");
    await expect(onde.getByRole("link", { name: "(67) 3301-9858" })).toHaveAttribute(
      "href",
      "tel:+556733019858",
    );
  });

  test("a clinica ends with the three words and the cta", async ({ page }) => {
    const ultima = page.locator("main > section").last();
    await expect(ultima.getByRole("heading", { level: 3 })).toHaveText(
      ["Acolhimento", "Experiência", "Dedicação"],
      { ignoreCase: true },
    );
    await expect(
      ultima.getByRole("link", { name: "Agende sua avaliação auditiva" }),
    ).toHaveAttribute("href", "/agendar");
  });
});
