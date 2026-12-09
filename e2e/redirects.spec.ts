import { expect, test } from "@playwright/test";

test.describe("redirects", () => {
  test("avaliacao-auditiva answers 301 to the landing", async ({ request }) => {
    const response = await request.get("/avaliacao-auditiva", { maxRedirects: 0 });
    expect(response.status()).toBe(301);
    expect(new URL(response.headers()["location"], "http://localhost").pathname).toBe(
      "/lp/avaliacao-auditiva",
    );
  });
});
