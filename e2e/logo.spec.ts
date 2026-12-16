import { expect, type Locator, type Page, test } from "@playwright/test";

/** LG-01 (AD-038, AD-039): a logo oficial no cabeçalho, no rodapé e no topo das landings. */
const PAGINAS = ["/", "/blog"];
const LANDING = "/lp/avaliacao-auditiva";
const ALT = "Plenitude Centro Auditivo";
const PROPORCAO = 946 / 345;

const cabecalho = (page: Page) => page.locator("header[data-cabecalho-site] [data-logo]");
const rodape = (page: Page) => page.getByRole("contentinfo").locator("[data-logo]");
const topoLanding = (page: Page) => page.locator("header [data-logo]").first();

/** A imagem carregada (não só o texto alternativo) e a caixa dela na página. */
async function caixa(logo: Locator) {
  const img = logo.getByRole("img", { name: ALT });
  await expect(img).toBeVisible();
  await expect.poll(() => img.evaluate((el: HTMLImageElement) => el.naturalWidth)).toBe(946);
  return (await img.boundingBox())!;
}

test.describe("logo", () => {
  test("appears in the header the footer and the landing with no text logotype", async ({
    page,
  }) => {
    for (const path of PAGINAS) {
      await page.goto(path);
      for (const logo of [cabecalho(page), rodape(page)]) {
        const img = logo.getByRole("img", { name: ALT });
        await expect(img, path).toHaveAttribute("src", "/brand/logo-plenitude.png");
        // Nenhum texto visível além da imagem: o logotipo textual (AD-019) saiu.
        await expect(logo, path).toHaveText("");
      }
    }
    await page.goto(LANDING);
    const logo = topoLanding(page);
    await expect(logo.getByRole("img", { name: ALT })).toHaveAttribute(
      "src",
      "/brand/logo-plenitude.png",
    );
    await expect(logo).toHaveText("");
  });

  test("is 56 px tall in the header and the landing from 1024 px", async ({ page }) => {
    for (const largura of [1024, 1440]) {
      await page.setViewportSize({ width: largura, height: 900 });
      for (const path of PAGINAS) {
        await page.goto(path);
        expect((await caixa(cabecalho(page))).height, `${path} ${largura}`).toBeCloseTo(56, 0);
      }
      await page.goto(LANDING);
      expect((await caixa(topoLanding(page))).height, `landing ${largura}`).toBeCloseTo(56, 0);
    }
  });

  test("is 44 px tall in the header and the landing below 1024 px", async ({ page }) => {
    for (const largura of [390, 1023]) {
      await page.setViewportSize({ width: largura, height: 844 });
      for (const path of PAGINAS) {
        await page.goto(path);
        expect((await caixa(cabecalho(page))).height, `${path} ${largura}`).toBeCloseTo(44, 0);
      }
      await page.goto(LANDING);
      expect((await caixa(topoLanding(page))).height, `landing ${largura}`).toBeCloseTo(44, 0);
    }
  });

  test("is 72 px tall in the footer", async ({ page }) => {
    for (const largura of [390, 1440]) {
      await page.setViewportSize({ width: largura, height: 900 });
      for (const path of PAGINAS) {
        await page.goto(path);
        const logo = rodape(page);
        await logo.scrollIntoViewIfNeeded();
        expect((await caixa(logo)).height, `${path} ${largura}`).toBeCloseTo(72, 0);
      }
    }
  });

  test("keeps the proportion of the file", async ({ page }) => {
    for (const largura of [390, 1440]) {
      await page.setViewportSize({ width: largura, height: 900 });
      for (const path of ["/", LANDING]) {
        await page.goto(path);
        const alvos = path === LANDING ? [topoLanding(page)] : [cabecalho(page), rodape(page)];
        for (const logo of alvos) {
          await logo.scrollIntoViewIfNeeded();
          const { width, height } = await caixa(logo);
          expect(Math.abs(width - height * PROPORCAO), `${path} ${largura}`).toBeLessThanOrEqual(1);
        }
      }
    }
  });

  test("links home with a 44 px target in the header and the footer", async ({ page }) => {
    for (const largura of [390, 1440]) {
      await page.setViewportSize({ width: largura, height: 900 });
      await page.goto("/blog");
      for (const logo of [cabecalho(page), rodape(page)]) {
        await expect(logo).toHaveAttribute("href", "/");
        await expect(logo).toHaveAccessibleName("Plenitude Centro Auditivo, início");
        await logo.scrollIntoViewIfNeeded();
        const alvo = (await logo.boundingBox())!;
        expect(alvo.width, `${largura}`).toBeGreaterThanOrEqual(44);
        expect(alvo.height, `${largura}`).toBeGreaterThanOrEqual(44);
      }
    }
    // Na landing, a logo não é link (PG-11 AC 3).
    await page.goto(LANDING);
    await expect(topoLanding(page).locator("xpath=ancestor-or-self::a")).toHaveCount(0);
  });
});
