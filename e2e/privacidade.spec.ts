import { expect, test } from "@playwright/test";

const EMAIL = "contato@centroauditivoplenitude.com.br";

test.describe("privacidade", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/privacidade");
  });

  test("privacidade names controller data purposes providers retention and cookies", async ({
    page,
  }) => {
    const bloco = (id: string) => page.locator(`main [data-privacidade="${id}"]`);
    await expect(bloco("controlador")).toContainText("Plenitude Centro Auditivo");
    await expect(bloco("controlador")).toContainText("CNPJ 66.299.768/0001-16");
    await expect(bloco("controlador")).toContainText(EMAIL);
    // Dados do agendamento e do formulário de interesse em aparelho.
    await expect(bloco("dados")).toContainText(/agendamento online:.*nome, WhatsApp e e-mail/i);
    await expect(bloco("dados")).toContainText(/interesse em aparelho:.*nome, WhatsApp/i);
    // Finalidade e base legal de cada um.
    await expect(bloco("finalidades")).toContainText(/Agendamento:.*Base legal/);
    await expect(bloco("finalidades")).toContainText(/Interesse em aparelho:.*Base legal/);
    for (const operador of ["Supabase", "Vercel", "Resend", "Google", "Meta"]) {
      await expect(bloco("operadores"), operador).toContainText(operador);
    }
    await expect(bloco("retencao")).toContainText(/guardados por/);
    for (const categoria of ["Necessários", "Estatística", "Marketing"]) {
      await expect(bloco("cookies"), categoria).toContainText(categoria);
    }
  });

  test("privacidade explains access correction and deletion by email", async ({ page }) => {
    const direitos = page.locator('main [data-privacidade="direitos"]');
    await expect(direitos).toContainText(/acesso/);
    await expect(direitos).toContainText(/correção/);
    await expect(direitos).toContainText(/exclusão/);
    await expect(direitos.getByRole("link", { name: EMAIL })).toHaveAttribute(
      "href",
      `mailto:${EMAIL}`,
    );
  });

  test("privacidade shows the clinic address on the official domain", async ({ page }) => {
    const enderecos = await page
      .locator('main a[href^="mailto:"]')
      .evaluateAll((links) => links.map((a) => a.textContent?.trim()));
    expect(new Set(enderecos)).toEqual(new Set(["contato@centroauditivoplenitude.com.br"]));
    await expect(page.locator("body")).not.toContainText("plenitudecentroauditivo.com");
  });

  test("privacidade states that the site collects no health data", async ({ page }) => {
    await expect(page.locator('main [data-privacidade="saude"]')).toContainText(
      "Este site não coleta dados de saúde.",
    );
  });

  test("privacidade shows the last update date", async ({ page }) => {
    const data = page.locator("main [data-atualizacao]");
    await expect(data).toContainText(/Última atualização: \d{1,2} de [a-zç]+ de \d{4}/);
    await expect(data.locator("time")).toHaveAttribute("datetime", /^\d{4}-\d{2}-\d{2}$/);
  });
});
