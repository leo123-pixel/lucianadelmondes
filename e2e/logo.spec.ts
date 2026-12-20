import { expect, type Locator, type Page, test } from "@playwright/test";
import { FONT_SCALE_KEY } from "../src/components/site/font-size-toggle";

/** LG-01 (AD-038, AD-039): a logo oficial no cabeçalho, no rodapé e no topo das landings. */
const PAGINAS = ["/", "/blog"];
const LANDING = "/lp/avaliacao-auditiva";
const ALT = "Plenitude Centro Auditivo";
const PROPORCAO = 946 / 345;

/**
 * A imagem vem do arquivo oficial, entregue pelo next/image no tamanho em que aparece
 * (AD-049): o endereço é o do otimizador, com o PNG oficial como origem.
 */
async function deArquivoOficial(img: Locator, ctx: string) {
  await expect(img, ctx).toHaveAttribute("src", /^\/_next\/image\?/);
  const src = new URL((await img.getAttribute("src"))!, "http://localhost");
  expect(src.searchParams.get("url"), ctx).toBe("/brand/logo-plenitude.png");
}

const cabecalho = (page: Page) => page.locator("header[data-cabecalho-site] [data-logo]");
const rodape = (page: Page) => page.getByRole("contentinfo").locator("[data-logo]");
const topoLanding = (page: Page) => page.locator("header [data-logo]").first();

/**
 * A caixa da imagem carregada (não só o texto alternativo). O rodapé chega primeiro como
 * fallback do Suspense e é trocado pelo do banco: espera a página parar de carregar e mede
 * de novo se a imagem sair do DOM no meio (achado F1 do Verifier).
 */
async function caixa(logo: Locator) {
  await logo.page().waitForLoadState("networkidle");
  let medida: { x: number; y: number; width: number; height: number } | null = null;
  await expect(async () => {
    await logo.scrollIntoViewIfNeeded();
    const img = logo.getByRole("img", { name: ALT });
    // Carregada, na proporção do arquivo oficial (a cópia é reduzida, AD-049).
    const natural = await img.evaluate((el: HTMLImageElement) => [
      el.naturalWidth,
      el.naturalHeight,
    ]);
    expect(natural[0]).toBeGreaterThan(0);
    // Altura a menos de um pixel e meio da exata para a largura (arredondamento da cópia).
    expect(Math.abs(natural[1]! - natural[0]! / PROPORCAO)).toBeLessThanOrEqual(1.5);
    medida = await img.boundingBox();
    expect(medida).not.toBeNull();
  }).toPass({ timeout: 10_000 });
  return medida!;
}

test.describe("logo", () => {
  test("appears in the header the footer and the landing with no text logotype", async ({
    page,
  }) => {
    for (const path of PAGINAS) {
      await page.goto(path);
      for (const logo of [cabecalho(page), rodape(page)]) {
        const img = logo.getByRole("img", { name: ALT });
        await deArquivoOficial(img, path);
        // Nenhum texto visível além da imagem: o logotipo textual (AD-019) saiu.
        await expect(logo, path).toHaveText("");
      }
    }
    await page.goto(LANDING);
    const logo = topoLanding(page);
    await deArquivoOficial(logo.getByRole("img", { name: ALT }), LANDING);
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
      await page.waitForLoadState("networkidle");
      for (const logo of [cabecalho(page), rodape(page)]) {
        await expect(logo).toHaveAttribute("href", "/");
        await expect(logo).toHaveAccessibleName("Plenitude Centro Auditivo, início");
        // Mede de novo se o rodapé for trocado no meio (achado F1 do Verifier).
        await expect(async () => {
          await logo.scrollIntoViewIfNeeded();
          const alvo = (await logo.boundingBox())!;
          expect(alvo.width, `${largura}`).toBeGreaterThanOrEqual(44);
          expect(alvo.height, `${largura}`).toBeGreaterThanOrEqual(44);
        }).toPass({ timeout: 10_000 });
      }
    }
    // Na landing, a logo não é link (PG-11 AC 3).
    await page.goto(LANDING);
    await expect(topoLanding(page).locator("xpath=ancestor-or-self::a")).toHaveCount(0);
  });

  test("shows no link in the landing header", async ({ page }) => {
    for (const largura of [390, 1440]) {
      await page.setViewportSize({ width: largura, height: 900 });
      await page.goto(LANDING);
      const logo = topoLanding(page);
      await expect(logo.getByRole("img", { name: ALT }), `${largura}`).toBeVisible();
      await expect(logo.locator("xpath=ancestor-or-self::a"), `${largura}`).toHaveCount(0);
      await expect(
        page
          .locator("header")
          .first()
          .getByRole("link", { name: /Plenitude/ }),
      ).toHaveCount(0);
    }
  });

  test("keeps 44 and 56 px in the header with the larger font", async ({ page }) => {
    // O A+ aumenta o texto, não a logo (achado F3 do Verifier).
    await page.addInitScript((key) => localStorage.setItem(key, "lg"), FONT_SCALE_KEY);
    for (const [largura, altura] of [
      [390, 44],
      [1440, 56],
    ]) {
      await page.setViewportSize({ width: largura, height: 900 });
      for (const path of [...PAGINAS, LANDING]) {
        await page.goto(path);
        await expect(page.locator("html")).toHaveAttribute("data-font-scale", "lg");
        const logo = path === LANDING ? topoLanding(page) : cabecalho(page);
        expect((await caixa(logo)).height, `${path} ${largura}`).toBeCloseTo(altura, 0);
      }
      await page.goto("/");
      expect((await caixa(rodape(page))).height, `rodapé ${largura}`).toBeCloseTo(72, 0);
    }
  });

  test("fits the alt text in its box when the image does not load", async ({ page }) => {
    // O PNG oficial e as cópias do next/image feitas dele.
    await page.route(
      (url) => url.href.includes("logo-plenitude.png"),
      (rota) => rota.abort(),
    );
    for (const largura of [390, 1440]) {
      await page.setViewportSize({ width: largura, height: 900 });
      await page.goto("/");
      await page.waitForLoadState("networkidle");
      for (const logo of [cabecalho(page), rodape(page)]) {
        const img = logo.getByRole("img", { name: ALT });
        await img.scrollIntoViewIfNeeded();
        // O texto alternativo, quebrado em linhas na largura da caixa, cabe na altura dela.
        const cabe = await img.evaluate((el: HTMLImageElement) => {
          const estilo = getComputedStyle(el);
          const ctx = document.createElement("canvas").getContext("2d")!;
          ctx.font = `${estilo.fontWeight} ${estilo.fontSize} ${estilo.fontFamily}`;
          const largura = el.getBoundingClientRect().width;
          const altura = el.getBoundingClientRect().height;
          const linhas: string[] = [];
          for (const palavra of el.alt.split(" ")) {
            const ultima = linhas.at(-1);
            if (ultima && ctx.measureText(`${ultima} ${palavra}`).width <= largura) {
              linhas[linhas.length - 1] = `${ultima} ${palavra}`;
            } else linhas.push(palavra);
          }
          const maisLarga = Math.max(...linhas.map((l) => ctx.measureText(l).width));
          return {
            quebrado: el.naturalWidth === 0,
            // O texto precisa aparecer, não só caber: nada de cor transparente.
            visivel: !["transparent", "rgba(0, 0, 0, 0)"].includes(estilo.color),
            larguraOk: maisLarga <= largura,
            alturaOk: linhas.length * parseFloat(estilo.lineHeight) <= altura,
          };
        });
        expect(cabe, `${largura}`).toEqual({
          quebrado: true,
          visivel: true,
          larguraOk: true,
          alturaOk: true,
        });
      }
    }
  });
});
