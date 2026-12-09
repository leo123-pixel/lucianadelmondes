import { expect, test } from "@playwright/test";

test.describe("smoke", () => {
  test("home answers 200 on the production build", async ({ page }) => {
    const response = await page.goto("/");
    expect(response?.status()).toBe(200);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  });
});
