import { expect, test } from "@playwright/test";
import { findFirstPerson } from "../src/lib/compliance/first-person";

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
    expect(findFirstPerson(fora)).toBeNull();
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

  const FOTO_ALT =
    "Luciana Delmondes, fonoaudióloga, segurando um aparelho auditivo receptor no canal";

  test("a clinica shows the photo of Luciana in the frame of the capture", async ({ page }) => {
    const quadro = page.locator("[data-clinica-foto]");
    const foto = quadro.getByRole("img", { name: FOTO_ALT });
    await expect(foto).toBeVisible();
    await expect(foto).toHaveAttribute("src", "/img/fundadora/luciana-aparelho.webp");
    await expect
      .poll(() => foto.evaluate((img: HTMLImageElement) => img.complete && img.naturalWidth))
      .toBe(800);
    // O aviso do placeholder saiu da página inteira.
    await expect(page.locator("body")).not.toContainText("[Foto:");
  });

  test("a clinica photo fills the frame and loads first", async ({ page }) => {
    for (const largura of [1440, 390]) {
      await page.setViewportSize({ width: largura, height: 900 });
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.goto("/a-clinica");
      const quadro = page.locator("[data-clinica-foto]");
      const foto = quadro.getByRole("img", { name: FOTO_ALT });
      const q = (await quadro.boundingBox())!;
      const f = (await foto.boundingBox())!;
      // A foto cobre o quadro inteiro (até 1 px da borda de 1 px), na proporção 624 : 780.
      expect(Math.abs(f.x - q.x)).toBeLessThanOrEqual(1);
      expect(Math.abs(f.y - q.y)).toBeLessThanOrEqual(1);
      expect(Math.abs(f.width - q.width)).toBeLessThanOrEqual(2);
      expect(Math.abs(f.height - q.height)).toBeLessThanOrEqual(2);
      expect(q.width / q.height).toBeCloseTo(624 / 780, 2);
      // A foto desenhada cobre a caixa (sem faixas vazias), com o foco combinado na spec.
      const ajuste = await foto.evaluate((img) => {
        const cs = getComputedStyle(img);
        return [cs.objectFit, cs.objectPosition];
      });
      expect(ajuste).toEqual(["cover", "50% 40%"]);
      // Foto do topo da página: carrega de imediato, com largura e altura declaradas.
      await expect(foto).not.toHaveAttribute("loading", "lazy");
      await expect(foto).toHaveAttribute("width", "800");
      await expect(foto).toHaveAttribute("height", "1199");
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
        largura,
      );
    }
  });

  test("home founder section shows no photo", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("[data-home-section='fundadora'] img")).toHaveCount(0);
  });
});
