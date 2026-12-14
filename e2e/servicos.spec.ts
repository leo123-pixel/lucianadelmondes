import { expect, test } from "@playwright/test";

const AVALIACAO = "/servicos/avaliacao-auditiva";

test.describe("avaliacao", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(AVALIACAO);
  });

  test("avaliacao breadcrumb links inicio and servicos", async ({ page }) => {
    const trilha = page.getByRole("navigation", { name: "Você está em" });
    await expect(trilha.getByRole("link")).toHaveCount(2);
    await expect(trilha.getByRole("link", { name: "Início" })).toHaveAttribute("href", "/");
    await expect(trilha.getByRole("link", { name: "Serviços" })).toHaveAttribute(
      "href",
      "/servicos",
    );
    const atual = trilha.locator('[aria-current="page"]');
    await expect(atual).toHaveCount(1);
    await expect(atual).toHaveText("Avaliação auditiva");
  });

  test("avaliacao whatsapp button names the evaluation", async ({ page }) => {
    const botao = page.locator("main").getByRole("link", { name: "Tirar dúvidas no WhatsApp" });
    await expect(botao).toHaveCount(1);
    const href = await botao.getAttribute("href");
    expect(href).toMatch(/^https:\/\/wa\.me\/5567991272015\?text=/);
    const texto = new URL(href ?? "").searchParams.get("text") ?? "";
    expect(texto).toMatch(/avaliação auditiva/i);
  });

  test("avaliacao shows four questions before the final call", async ({ page }) => {
    const perguntas = page.locator("main [data-accordion] summary");
    await expect(perguntas).toHaveCount(4);
    await expect(perguntas.first()).toContainText("Como me preparar para a avaliação?");
    // O acordeão vem antes da chamada final, que é a última seção.
    const ordem = await page.evaluate(() => {
      const faq = document.querySelector("main [data-accordion]");
      const chamada = document.querySelector("main [data-servico-chamada]");
      const ultima = document.querySelector("main > section:last-of-type");
      return {
        antes: !!faq && !!chamada && !!(faq.compareDocumentPosition(chamada) & 4),
        chamadaPorUltimo: chamada === ultima,
      };
    });
    expect(ordem).toEqual({ antes: true, chamadaPorUltimo: true });
  });

  test("avaliacao final button goes to agendar with tipo avaliacao", async ({ page }) => {
    const chamada = page.locator("main [data-servico-chamada]");
    await expect(chamada.getByRole("link", { name: "Escolher dia e horário" })).toHaveAttribute(
      "href",
      "/agendar?tipo=avaliacao-auditiva",
    );
  });

  test("avaliacao teleconsulta reads para todo o MS", async ({ page }) => {
    const cartao = page.locator("li", { has: page.getByRole("heading", { name: "Teleconsulta" }) });
    await expect(cartao).toContainText("Orientação e acompanhamento a distância para todo o MS.");
    await expect(cartao).not.toContainText(/outras cidades/i);
  });
});

test.describe("adaptacao", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/servicos/adaptacao-de-aparelho-auditivo");
  });

  test("adaptacao explains the four stages in order", async ({ page }) => {
    await expect(page.locator("main [data-passos] > li h3")).toHaveText([
      /seleção a partir da avaliação/i,
      /teste do aparelho/i,
      /ajuste fino/i,
      /acompanhamento/i,
    ]);
  });

  test("adaptacao links to the vitrine", async ({ page }) => {
    await expect(
      page.locator("main").getByRole("link", { name: "Ver aparelhos Beltone" }),
    ).toHaveAttribute("href", "/aparelhos-auditivos");
  });

  test("adaptacao shows the indication notice", async ({ page }) => {
    await expect(page.locator("main")).toContainText(
      "A indicação do aparelho depende da avaliação auditiva e da adaptação com a fonoaudióloga.",
    );
  });

  test("adaptacao ends with the evaluation cta", async ({ page }) => {
    const ultima = page.locator("main > section").last();
    await expect(
      ultima.getByRole("link", { name: "Agende sua avaliação auditiva" }),
    ).toHaveAttribute("href", "/agendar");
  });
});

test.describe("manutencao", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/servicos/manutencao-e-acompanhamento");
  });

  test("manutencao covers the five topics", async ({ page }) => {
    await expect(page.locator("main [data-topicos] > li h3")).toHaveText([
      /revisões periódicas/i,
      /limpeza/i,
      /ajustes/i,
      /ajuste remoto pelo app beltone/i,
      /para quem já usa aparelho/i,
    ]);
  });

  test("manutencao ends with the cta and whatsapp", async ({ page }) => {
    const ultima = page.locator("main > section").last();
    await expect(
      ultima.getByRole("link", { name: "Agende sua avaliação auditiva" }),
    ).toHaveAttribute("href", "/agendar");
    const whatsapp = ultima.getByRole("link", { name: /WhatsApp/ });
    await expect(whatsapp).toHaveAttribute("href", /^https:\/\/wa\.me\/5567991272015\?text=/);
    const texto = new URL((await whatsapp.getAttribute("href")) ?? "").searchParams.get("text");
    expect(texto).toMatch(/manutenção/i);
  });
});

test.describe("tampoes", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/servicos/tampoes-personalizados");
  });

  test("tampoes shows the four uses", async ({ page }) => {
    await expect(page.locator("main [data-topicos] > li h3")).toHaveText([
      /pré ou pós-cirúrgico/i,
      /\(epi\)/i,
      /natação/i,
      /ponto musical/i,
    ]);
  });

  test("tampoes ends with whatsapp naming custom earplugs and the cta", async ({ page }) => {
    const ultima = page.locator("main > section").last();
    const whatsapp = ultima.getByRole("link", { name: /WhatsApp/ });
    await expect(whatsapp).toHaveAttribute("href", /^https:\/\/wa\.me\/5567991272015\?text=/);
    const texto = new URL((await whatsapp.getAttribute("href")) ?? "").searchParams.get("text");
    expect(texto).toMatch(/tampões personalizados/i);
    await expect(
      ultima.getByRole("link", { name: "Agende sua avaliação auditiva" }),
    ).toHaveAttribute("href", "/agendar");
  });
});

test.describe("servicos", () => {
  test("servicos lists the four services with avaliacao featured", async ({ page }) => {
    await page.goto("/servicos");
    const cartoes = page.locator("main [data-card-servico]");
    await expect(cartoes).toHaveCount(4);
    const hrefs = await cartoes.evaluateAll((els) => els.map((el) => el.getAttribute("href")));
    expect(hrefs).toEqual([
      "/servicos/avaliacao-auditiva",
      "/servicos/adaptacao-de-aparelho-auditivo",
      "/servicos/manutencao-e-acompanhamento",
      "/servicos/tampoes-personalizados",
    ]);
    const destaque = page.locator('main [data-card-servico="destaque"]');
    await expect(destaque).toHaveCount(1);
    await expect(destaque).toHaveAttribute("href", "/servicos/avaliacao-auditiva");
    await expect(destaque.getByRole("heading")).toHaveText(/avaliação auditiva/i);
  });
});
