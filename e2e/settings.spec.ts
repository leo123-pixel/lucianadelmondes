import { expect, test } from "@playwright/test";
import { serviceClient } from "./db";

// Roda no projeto "settings", depois dos demais (playwright.config.ts): altera a linha única.
test.describe("settings", () => {
  test("footer shows the clinic data read from public_settings", async ({ page }) => {
    const db = serviceClient();
    const { data: antes, error } = await db.from("settings").select("instagram").single();
    if (error) throw error;
    const novo = "plenitude_teste_e4";
    try {
      const { error: erroTroca } = await db
        .from("settings")
        .update({ instagram: novo })
        .eq("id", 1);
      if (erroTroca) throw erroTroca;

      await page.goto("/");
      const rodape = page.locator("footer");
      const link = rodape.getByRole("link", { name: `Instagram @${novo}` });
      await expect(link).toBeVisible();
      await expect(link).toHaveAttribute("href", `https://instagram.com/${novo}`);
      await expect(rodape).not.toContainText(`@${antes.instagram}`);
    } finally {
      await db.from("settings").update({ instagram: antes.instagram }).eq("id", 1);
    }
  });
});
