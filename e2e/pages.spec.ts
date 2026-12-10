import { expect, test } from "@playwright/test";

/** Páginas do grupo (site) deste épico. Cada tarefa acrescenta a sua. */
export const SITE_PAGES = [
  "/",
  "/a-clinica",
  "/servicos",
  "/servicos/avaliacao-auditiva",
  "/servicos/adaptacao-de-aparelho-auditivo",
  "/servicos/manutencao-e-acompanhamento",
  "/servicos/tampoes-personalizados",
  "/duvidas",
  "/contato",
  "/privacidade",
];

const IDENTIFICATION =
  "Plenitude Centro Auditivo · CNPJ 66.299.768/0001-16 · Luciana Delmondes, Fonoaudióloga";

test.describe("pages", () => {
  test("site pages render header footer and whatsapp", async ({ page }) => {
    for (const path of SITE_PAGES) {
      await page.goto(path);
      const header = page.getByRole("banner");
      await expect(header, path).toBeVisible();
      await expect(header.getByRole("link", { name: "Agendar avaliação" }), path).toBeVisible();
      // Rodapé completo: as três colunas e a linha de identificação.
      const footer = page.getByRole("contentinfo");
      for (const column of ["Navegação", "Atendimento", "Redes"]) {
        await expect(footer.getByText(column, { exact: true }), `${path} ${column}`).toBeVisible();
      }
      await expect(footer.getByText(IDENTIFICATION, { exact: false }), path).toBeVisible();
      const whatsapp = page.getByRole("link", { name: "Conversar no WhatsApp" }).last();
      await expect(whatsapp, path).toBeVisible();
      await expect(whatsapp, path).toHaveAttribute(
        "href",
        /^https:\/\/wa\.me\/5567991272015\?text=/,
      );
    }
  });

  test("unknown path answers 404 with home link and cta", async ({ page }) => {
    const response = await page.goto("/nao-existe");
    expect(response?.status()).toBe(404);
    const main = page.getByRole("main");
    await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
    await expect(main.getByRole("link", { name: "Voltar para o início" })).toHaveAttribute(
      "href",
      "/",
    );
    await expect(main.getByRole("link", { name: "Agende sua avaliação auditiva" })).toHaveAttribute(
      "href",
      "/agendar",
    );
    // A 404 também tem a moldura do site, com a linha de identificação.
    await expect(
      page.getByRole("contentinfo").getByText(IDENTIFICATION, { exact: false }),
    ).toBeVisible();
  });
});
