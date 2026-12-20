import { expect, type Route, test } from "@playwright/test";

const QUEIXAS = [
  "Escuto, mas não entendo o que as pessoas dizem.",
  "Parece que todo mundo fala baixo demais.",
  "Em casa reclamam do volume da TV.",
  "Tenho um zumbido que não passa.",
  "Em reuniões e ambientes grandes, eu me perco na conversa.",
  "Preciso olhar os lábios para entender.",
];

test.describe("home", () => {
  // E14 (QA-01): com as web fonts atrasadas, o texto do topo já reserva a altura que elas
  // ocupam; a foto do topo (só abaixo de 768 px) não muda de lugar quando elas chegam.
  test("the hero photo does not move when the fonts load", async ({ page }) => {
    // As larguras cobrem cada faixa em que a fonte de reserva quebra diferente da web font
    // (375, 412, 414 e 520 px moviam a foto antes da correção do achado 1 da verificação).
    for (const viewport of [
      { width: 320, height: 640 },
      { width: 360, height: 800 },
      { width: 375, height: 812 },
      { width: 390, height: 844 },
      { width: 412, height: 915 },
      { width: 414, height: 896 },
      { width: 520, height: 900 },
      { width: 600, height: 960 },
      { width: 767, height: 1024 },
      { width: 1440, height: 900 },
    ]) {
      await page.setViewportSize(viewport);
      const presas: Route[] = [];
      await page.route("**/_next/static/media/**", (rota) =>
        rota.request().resourceType() === "font" ? presas.push(rota) : rota.continue(),
      );
      await page.goto("/", { waitUntil: "domcontentloaded" });
      const ctx = `@${viewport.width}`;
      await expect(page.getByRole("heading", { level: 1 }), ctx).toBeVisible();
      // As fontes do topo foram pedidas e ainda não chegaram.
      await expect.poll(() => presas.length, ctx).toBeGreaterThan(0);
      const carregadas = () =>
        page.evaluate(() => [...document.fonts].filter((f) => f.status === "loaded").length);
      expect(await carregadas(), ctx).toBe(0);
      const foto = page.locator("[data-hero-foto]");
      const antes = await foto.boundingBox();

      for (const rota of presas) await rota.continue();
      await page.unroute("**/_next/static/media/**");
      await page.evaluate(() => document.fonts.ready);
      await expect.poll(carregadas, ctx).toBeGreaterThan(0);
      await page.evaluate(() => new Promise((ok) => requestAnimationFrame(() => ok(null))));
      const depois = await foto.boundingBox();

      if (viewport.width < 768) {
        expect(antes, ctx).not.toBeNull();
        expect(depois, ctx).toEqual(antes);
      } else {
        // A partir de 768 px a foto não aparece: nada a mover.
        await expect(foto, ctx).toBeHidden();
        expect(antes, ctx).toBeNull();
        expect(depois, ctx).toBeNull();
      }
    }
  });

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
});
