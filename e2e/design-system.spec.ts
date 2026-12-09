import { expect, test } from "@playwright/test";

test.describe("design-system", () => {
  test("page opens with 200 when the flag is on", async ({ page }) => {
    const response = await page.goto("/design-system");
    expect(response?.status()).toBe(200);
    await expect(page.getByRole("heading", { level: 2, name: "Paleta" })).toBeVisible();
    await expect(page.locator("[data-token]")).toHaveCount(7);
  });
});
