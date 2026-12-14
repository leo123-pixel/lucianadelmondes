import { expect, test } from "@playwright/test";
import { SITE } from "../src/content/site";

const GOOGLE = /(^|\.)(google|googleapis|gstatic|ggpht|googleusercontent)\.[a-z.]+$/;

test.describe("contato", () => {
  test("contato shows every channel from settings", async ({ page }) => {
    await page.goto("/contato");
    const canais = page.locator("main [data-canais]");
    await expect(canais.getByRole("link", { name: "Conversar no WhatsApp" })).toHaveAttribute(
      "href",
      new RegExp(`^https://wa\\.me/${SITE.whatsapp}\\?text=`),
    );
    await expect(canais.getByRole("link", { name: SITE.phone_mobile })).toHaveAttribute(
      "href",
      "tel:+5567991272015",
    );
    await expect(canais.getByRole("link", { name: SITE.phone_landline })).toHaveAttribute(
      "href",
      "tel:+556733019858",
    );
    await expect(canais.getByRole("link", { name: SITE.email })).toHaveAttribute(
      "href",
      `mailto:${SITE.email}`,
    );
    await expect(canais.locator('[data-canal="endereco"]')).toContainText(
      "Rua da Paz, 468, Jardim dos Estados, Campo Grande/MS · CEP 79020-250",
    );
    await expect(canais.locator('[data-canal="horario"]')).toBeVisible();
    await expect(canais.getByRole("link", { name: `@${SITE.instagram}` })).toHaveAttribute(
      "href",
      `https://instagram.com/${SITE.instagram}`,
    );
    await expect(canais.locator('[data-canal="estacionamento"]')).toContainText(
      /estacionamento e acessibilidade/i,
    );
  });

  test("contato makes no google request before the map is loaded", async ({ page }) => {
    const hosts: string[] = [];
    page.on("request", (request) => hosts.push(new URL(request.url()).hostname));
    await page.goto("/contato");
    await page.waitForLoadState("networkidle");
    await page.mouse.wheel(0, 4000);
    await page.waitForTimeout(500);
    await expect(page.getByRole("button", { name: "Carregar mapa" })).toBeVisible();
    await expect(page.locator("main iframe")).toHaveCount(0);
    expect(hosts.filter((host) => GOOGLE.test(host))).toEqual([]);
  });

  test("contato loads the map after carregar mapa", async ({ page }) => {
    // O Google não precisa responder: basta o embed ser pedido para o endereço certo.
    await page.route(/google\./, (route) => route.fulfill({ status: 200, body: "<html></html>" }));
    await page.goto("/contato");
    // O botão só carrega o mapa depois da hidratação: clicar antes não faz nada.
    await page.waitForLoadState("networkidle");
    await page.getByRole("button", { name: "Carregar mapa" }).click();
    const mapa = page.locator("main [data-mapa] iframe");
    await expect(mapa).toHaveCount(1);
    await expect(page.getByRole("button", { name: "Carregar mapa" })).toHaveCount(0);
    const src = new URL((await mapa.getAttribute("src")) ?? "");
    expect(src.hostname).toBe("www.google.com");
    expect(src.searchParams.get("output")).toBe("embed");
    expect(src.searchParams.get("q")).toContain("Rua da Paz, 468");
    expect(src.searchParams.get("q")).toContain("Campo Grande/MS");
  });

  test("contato shows the evaluation cta", async ({ page }) => {
    await page.goto("/contato");
    await expect(
      page.locator("main [data-contato-cta]").getByText("Agende sua avaliação auditiva"),
    ).toBeVisible();
    await expect(page.locator("main [data-contato-cta]")).toHaveAttribute("href", "/agendar");
  });

  test("contato shows the hours placeholder when hours are empty", async ({ page }) => {
    // Sem horário em settings (seed e fallback vazios até a clínica confirmar, C-02).
    expect(SITE.opening_hours).toEqual([]);
    await page.goto("/contato");
    await expect(page.locator('main [data-canal="horario"] dd')).toHaveText(
      "[horários a confirmar]",
    );
  });
});
