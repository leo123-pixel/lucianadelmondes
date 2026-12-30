import { expect, test } from "@playwright/test";

const QUEIXAS = [
  "Escuto, mas não entendo o que as pessoas dizem.",
  "Parece que todo mundo fala baixo demais.",
  "Em casa reclamam do volume da TV.",
  "Tenho um zumbido que não passa.",
  "Em reuniões e ambientes grandes, eu me perco na conversa.",
  "Preciso olhar os lábios para entender.",
];

test.describe("home", () => {
  test("shows six complaint cards with the dark sixth linking to agendar", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");
    const cards = page.locator("[data-card-queixa]");
    await expect(cards).toHaveCount(6);
    for (const [i, frase] of QUEIXAS.entries()) {
      await expect(cards.nth(i)).toContainText(String(i + 1).padStart(2, "0"));
      await expect(cards.nth(i)).toContainText(frase);
    }
    // Só o sexto é escuro e só ele tem o convite.
    for (let i = 0; i < 5; i++) await expect(cards.nth(i)).toHaveAttribute("data-tone", "light");
    const sixth = cards.nth(5);
    await expect(sixth).toHaveAttribute("data-tone", "dark");
    await expect(sixth.getByRole("link", { name: /Vamos entender juntos/ })).toHaveAttribute(
      "href",
      "/agendar",
    );
    await expect(page.locator("[data-card-queixa] a")).toHaveCount(1);
  });

  test("service cards link to the three service pages", async ({ page }) => {
    await page.goto("/");
    const section = page.locator("[data-home-section='servicos']");
    const expected = [
      ["Avaliação auditiva", "/servicos/avaliacao-auditiva"],
      ["Aparelho auditivo", "/servicos/adaptacao-de-aparelho-auditivo"],
      ["Tampões sob medida", "/servicos/tampoes-personalizados"],
    ];
    const cards = section.locator("[data-card-servico]");
    await expect(cards).toHaveCount(3);
    for (const [i, [titulo, href]] of expected.entries()) {
      await expect(cards.nth(i).getByRole("heading", { level: 3 })).toHaveText(titulo!);
      await expect(cards.nth(i)).toHaveAttribute("href", href!);
    }
    await expect(cards.first()).toHaveAttribute("data-card-servico", "destaque");
  });

  test("how it works opens with começamos pela sua história", async ({ page }) => {
    await page.goto("/");
    const section = page.locator("[data-home-section='como-funciona']");
    await expect(section.getByRole("heading", { level: 2 })).toHaveText(
      "Cerca de 40 minutos para sair sabendo o que está acontecendo",
    );
    const steps = section.locator("[data-etapas] > li");
    await expect(steps).toHaveCount(4);
    await expect(steps.first().locator("[data-etapa-texto]")).toHaveText(
      /^Começamos pela sua história/,
    );
    // Voz da clínica: nenhuma etapa fala na primeira pessoa do singular.
    await expect(section).not.toContainText(/\bComeço\b/);
    await expect(section.locator("[data-audiograma]")).toBeVisible();
  });

  test("founder shows the bio without corporate talks", async ({ page }) => {
    await page.goto("/");
    const section = page.locator("[data-home-section='fundadora']");
    await expect(section.getByText("24", { exact: true })).toBeVisible();
    await expect(section.locator("blockquote")).toContainText(
      "Ouvir é muito mais do que perceber sons.",
    );
    const signature = section.locator("[data-assinatura]");
    await expect(signature).toHaveText("Luciana");
    expect(await signature.evaluate((el) => getComputedStyle(el).fontFamily)).toMatch(/Italianno/i);
    await expect(section.locator("[data-founder-bio]")).toHaveText(
      "Fonoaudióloga formada pela UCDB em 2001, docente no SENAC em Segurança no Trabalho.",
    );
    // Palestras corporativas estão fora desta versão (CLAUDE.md).
    await expect(section).not.toContainText(/palestr|empresas/i);
    await expect(section.getByRole("link", { name: "Conheça a clínica" })).toHaveAttribute(
      "href",
      "/a-clinica",
    );
  });

  test("faq shows the five questions with the first open", async ({ page }) => {
    await page.goto("/");
    const section = page.locator("[data-home-section='faq']");
    await expect(section.getByRole("heading", { level: 2 })).toHaveText("Antes de agendar");
    const items = section.locator("details");
    await expect(items.locator("summary")).toHaveText([
      "Como sei se preciso fazer uma avaliação auditiva?",
      "Quanto tempo leva o exame?",
      "Fazer o exame significa que vou precisar de aparelho?",
      "Zumbido tem relação com perda auditiva?",
      "Você atende por teleconsulta?",
    ]);
    // Só a primeira aberta, com a resposta visível.
    await expect(items.nth(0)).toHaveAttribute("open", "");
    for (let i = 1; i < 5; i++) await expect(items.nth(i)).not.toHaveAttribute("open");
    await expect(section.getByText(/Quem costuma notar primeiro é a família/)).toBeVisible();
    await expect(section.getByText(/cerca de 40 minutos/)).toBeHidden();
  });

  test("final call shows escuta precisa with agendar and phone", async ({ page }) => {
    await page.goto("/");
    const section = page.locator("[data-home-section='chamada-final']");
    await expect(section.getByRole("heading", { level: 2 })).toHaveText("Escuta precisa.");
    await expect(
      section.getByRole("link", { name: "Agende sua avaliação auditiva" }),
    ).toHaveAttribute("href", "/agendar");
    await expect(section.getByRole("link", { name: "(67) 99127-2015" })).toHaveAttribute(
      "href",
      "tel:+5567991272015",
    );
  });

  test("has the same sections and texts at 390 and 1440", async ({ page }) => {
    // O que é conteúdo: seções, títulos, queixas, serviços, perguntas e a citação. O arranjo
    // do celular (cartões compactos, foto do hero, faixa 24 · Beltone · MS) fica de fora (AD-024).
    async function content(width: number) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto("/");
      // A seção de blog chega por streaming (Suspense): espera os artigos do seed.
      await expect(page.locator("[data-home-section='blog']")).toBeVisible();
      await page.evaluate(() => document.fonts.ready);
      return page.evaluate(() => {
        const visible = (sel: string) =>
          [...document.querySelectorAll<HTMLElement>(sel)]
            .filter((el) => el.checkVisibility())
            .map((el) => el.innerText.replace(/\s+/g, " ").trim().toLowerCase());
        return {
          sections: [...document.querySelectorAll<HTMLElement>("[data-home-section]")]
            .filter((el) => el.checkVisibility())
            .map((el) => el.dataset.homeSection),
          headings: visible("main h1, main h2, main h3"),
          queixas: visible("[data-card-queixa] p"),
          perguntas: visible("[data-home-section='faq'] summary"),
          citacao: visible("[data-home-section='fundadora'] blockquote"),
          bio: visible("[data-founder-bio]"),
        };
      });
    }
    const desktop = await content(1440);
    const mobile = await content(390);
    expect(desktop.sections).toEqual([
      "hero",
      "queixas",
      "servicos",
      "como-funciona",
      "modelos",
      "fundadora",
      "blog",
      "faq",
      "chamada-final",
    ]);
    expect(desktop.queixas).toHaveLength(6);
    expect(desktop.perguntas).toHaveLength(5);
    expect(mobile).toEqual(desktop);
  });

  test("mobile hero shows the photo and the 24 beltone ms strip only below 768px", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/");
    await expect(page.locator("[data-hero-foto]")).toBeVisible();
    await expect(page.locator("[data-hero-numeros] dd")).toHaveText(["24", "Beltone", "MS"]);
    await page.setViewportSize({ width: 1440, height: 900 });
    await expect(page.locator("[data-hero-foto]")).toBeHidden();
    await expect(page.locator("[data-hero-numeros]")).toBeHidden();
  });

  const FOTO_HERO = "/img/fundadora/luciana-sorrindo.webp";
  const FOTO_HERO_ALT = "Luciana Delmondes, fonoaudióloga e fundadora da Plenitude, sorrindo";

  test("mobile hero shows the photo of Luciana", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/");
    const foto = page.locator("[data-hero-foto]").getByRole("img", { name: FOTO_HERO_ALT });
    await expect(foto).toBeVisible();
    await expect
      .poll(() =>
        foto.evaluate((img: HTMLImageElement) => [
          img.complete && img.naturalWidth,
          img.currentSrc && new URL(img.currentSrc).pathname,
        ]),
      )
      .toEqual([800, FOTO_HERO]);
    await expect(page.locator("body")).not.toContainText("[Foto do ensaio: fachada");
  });

  test("mobile hero photo fills the arch", async ({ page }) => {
    for (const largura of [320, 390]) {
      await page.setViewportSize({ width: largura, height: 844 });
      await page.goto("/");
      const arco = page.locator("[data-hero-foto]");
      const foto = arco.getByRole("img", { name: FOTO_HERO_ALT });
      const a = (await arco.boundingBox())!;
      const f = (await foto.boundingBox())!;
      // Até 1 px de cada lado: a borda do arco.
      expect(Math.abs(f.x - a.x)).toBeLessThanOrEqual(1);
      expect(Math.abs(f.y - a.y)).toBeLessThanOrEqual(1);
      expect(Math.abs(f.width - a.width)).toBeLessThanOrEqual(2);
      expect(Math.abs(f.height - a.height)).toBeLessThanOrEqual(2);
      expect(a.width / a.height).toBeCloseTo(350 / 380, 2);
      const ajuste = await foto.evaluate((img) => {
        const cs = getComputedStyle(img);
        return [cs.objectFit, cs.objectPosition];
      });
      expect(ajuste).toEqual(["cover", "50% 15%"]);
      await expect(arco).toHaveCSS("overflow", "hidden");
      // Começo da página no celular: carrega de imediato e com prioridade.
      await expect(foto).toHaveAttribute("fetchpriority", "high");
      await expect(foto).not.toHaveAttribute("loading", "lazy");
      await expect(foto).toHaveAttribute("width", "800");
      await expect(foto).toHaveAttribute("height", "1198");
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
        largura,
      );
    }
  });

  // Quem aumenta a letra do navegador muda o ponto de corte: o arco visível nunca fica vazio.
  test("mobile hero arch always has the photo with a larger browser font", async ({ page }) => {
    const cdp = await page.context().newCDPSession(page);
    await cdp.send("Page.setFontSizes", { fontSizes: { standard: 24 } });
    await page.setViewportSize({ width: 900, height: 900 });
    await page.goto("/");
    await expect(page.locator("[data-hero-foto]")).toBeVisible();
    await expect
      .poll(() =>
        page
          .locator("[data-hero-foto] img")
          .evaluate((img: HTMLImageElement) => img.complete && img.naturalWidth),
      )
      .toBe(800);
  });

  test("mobile hero photo is not downloaded on desktop", async ({ page }) => {
    const pedidos: string[] = [];
    page.on("request", (r) => pedidos.push(r.url()));
    for (const largura of [768, 1440]) {
      await page.setViewportSize({ width: largura, height: 900 });
      await page.goto("/", { waitUntil: "load" });
      await expect(page.locator("[data-hero-foto]")).toBeHidden();
    }
    expect(pedidos.filter((url) => url.includes("luciana-sorrindo"))).toEqual([]);
  });

  // E14 (LN-01, AC 3): numa rede lenta, a troca das fontes não empurra o começo da página.
  test("the home hero stays in place when the fonts arrive", async ({ browser, baseURL }) => {
    for (const largura of [360, 390, 412]) {
      const contexto = await browser.newContext({
        baseURL,
        viewport: { width: largura, height: 823 },
      });
      const page = await contexto.newPage();
      await page.route("**/*.woff2", async (rota) => {
        await new Promise((ok) => setTimeout(ok, 1_000));
        await rota.continue();
      });
      await page.addInitScript(() => {
        const w = window as unknown as { cls: number };
        w.cls = 0;
        new PerformanceObserver((lista) => {
          for (const e of lista.getEntries() as unknown as {
            value: number;
            hadRecentInput: boolean;
          }[])
            if (!e.hadRecentInput) w.cls += e.value;
        }).observe({ type: "layout-shift", buffered: true });
      });
      await page.goto("/");
      await page.evaluate(() => document.fonts.ready);
      await page.waitForTimeout(300);
      const cls = await page.evaluate(() => (window as unknown as { cls: number }).cls);
      expect(cls, `${largura} px`).toBeLessThanOrEqual(0.1);
      await contexto.close();
    }
  });
});
