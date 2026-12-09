import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const LARGURAS = [
  { nome: "1440", width: 1440, height: 900 },
  { nome: "390", width: 390, height: 844 },
];

test.describe("design-system a11y", () => {
  for (const { nome, width, height } of LARGURAS) {
    test(`axe finds no serious or critical violation at ${nome}px`, async ({ page }) => {
      await page.setViewportSize({ width, height });
      // Com movimento reduzido, os .reveal ficam no estado final e o contraste medido é o real.
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.goto("/design-system");
      await page.evaluate(() => document.fonts.ready);

      const { violations } = await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
        .analyze();
      const graves = violations.filter((v) => v.impact === "serious" || v.impact === "critical");
      expect(
        graves.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`),
      ).toEqual([]);
    });
  }
});
