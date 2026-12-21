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

  const FOTO_ALT =
    "Luciana Delmondes, fonoaudióloga, segurando um aparelho auditivo receptor no canal";

  test("founder photo loads in the founder section", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");
    const foto = page
      .locator("[data-home-section='fundadora']")
      .getByRole("img", { name: FOTO_ALT });
    await foto.scrollIntoViewIfNeeded();
    await expect(foto).toBeVisible();
    await expect(foto).toHaveAttribute("src", "/img/fundadora/luciana-aparelho.webp");
    // A imagem carregou de verdade, não só a tag.
    await expect
      .poll(() => foto.evaluate((img: HTMLImageElement) => img.complete && img.naturalWidth))
      .toBe(800);
  });

  test("founder photo has no frame border or rounded corners and fades into the background", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    const section = page.locator("[data-home-section='fundadora']");
    const foto = section.getByRole("img", { name: FOTO_ALT });
    await foto.scrollIntoViewIfNeeded();
    await expect
      .poll(() => foto.evaluate((img: HTMLImageElement) => img.complete && img.naturalWidth))
      .toBe(800);
    // A foto e cada caixa que a envolve, até a coluna que também guarda o "24": nenhuma borda,
    // canto arredondado, contorno, sombra ou recorte. A coluna em si só tem o fio vertical entre
    // as colunas, anterior à foto, que não a emoldura.
    const molduras = await foto.evaluate((img) => {
      const achados: string[] = [];
      const numero = [...img.closest("[data-home-section]")!.querySelectorAll("p")].find(
        (p) => p.textContent?.trim() === "24",
      )!;
      for (let el: Element | null = img; el && !el.contains(numero); el = el.parentElement) {
        const cs = getComputedStyle(el);
        for (const lado of ["top", "right", "bottom", "left"]) {
          if (
            parseFloat(cs.getPropertyValue(`border-${lado}-width`)) > 0 &&
            cs.getPropertyValue(`border-${lado}-style`) !== "none"
          )
            achados.push(`borda ${lado} em ${el.tagName}`);
        }
        for (const canto of ["top-left", "top-right", "bottom-left", "bottom-right"])
          if (parseFloat(cs.getPropertyValue(`border-${canto}-radius`)) > 0)
            achados.push(`canto ${canto} em ${el.tagName}`);
        if (cs.outlineStyle !== "none" && parseFloat(cs.outlineWidth) > 0)
          achados.push(`contorno em ${el.tagName}`);
        if (cs.boxShadow !== "none") achados.push(`sombra em ${el.tagName}`);
        if (cs.clipPath !== "none") achados.push(`recorte em ${el.tagName}`);
      }
      return achados;
    });
    expect(molduras).toEqual([]);
    // As bordas se dissolvem: na tela, o pixel junto de cada borda tem a cor do fundo da seção,
    // e o interior da foto não.
    const caixa = (await section.locator("[data-founder-foto]").boundingBox())!;
    const png = (await page.screenshot({ clip: caixa })).toString("base64");
    const fundo = await section.evaluate((el) => getComputedStyle(el).backgroundColor);
    const amostras = await page.evaluate(async (dados) => {
      const img = new Image();
      img.src = `data:image/png;base64,${dados}`;
      await img.decode();
      const canvas = document.createElement("canvas");
      canvas.width = img.width;
      canvas.height = img.height;
      const ctx = canvas.getContext("2d")!;
      ctx.drawImage(img, 0, 0);
      const px = (x: number, y: number) => [...ctx.getImageData(x, y, 1, 1).data.slice(0, 3)];
      const w = img.width;
      const h = img.height;
      return {
        bordas: [px(1, h / 2), px(w - 2, h / 2), px(w / 2, 1), px(w / 2, h - 2)],
        // Pontos internos da foto (30, 50 e 70% em cada eixo): rosto, mão e aparelho.
        interior: [0.3, 0.5, 0.7].flatMap((fx) => [0.3, 0.5, 0.7].map((fy) => px(w * fx, h * fy))),
      };
    }, png);
    const rgb = fundo.match(/\d+/g)!.slice(0, 3).map(Number);
    const distancia = (c: number[]) => Math.max(...c.map((v, i) => Math.abs(v - rgb[i])));
    for (const borda of amostras.bordas) expect(distancia(borda)).toBeLessThanOrEqual(6);
    expect(Math.max(...amostras.interior.map(distancia))).toBeGreaterThan(40);
  });

  test("founder photo sits in the left column above the 24 on desktop", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    // Mede o arranjo final, sem a animação de entrada da seção.
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    const section = page.locator("[data-home-section='fundadora']");
    await section.scrollIntoViewIfNeeded();
    const foto = (await section.getByRole("img", { name: FOTO_ALT }).boundingBox())!;
    const numero = (await section.getByText("24", { exact: true }).boundingBox())!;
    const citacao = (await section.locator("blockquote").boundingBox())!;
    // Coluna da esquerda: a foto termina antes da citação começar, e o "24" vem logo abaixo dela.
    expect(foto.x + foto.width).toBeLessThanOrEqual(citacao.x);
    expect(foto.y + foto.height).toBeLessThanOrEqual(numero.y);
    expect(numero.x + numero.width).toBeLessThanOrEqual(citacao.x);
    expect(foto.x).toBeLessThan(720);
    // Recorte 4 : 5 da foto.
    expect(foto.width / foto.height).toBeCloseTo(0.8, 2);
  });

  test("founder photo comes before the 24 and the quote on mobile", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    // Mede o arranjo final, sem a animação de entrada da seção.
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    const section = page.locator("[data-home-section='fundadora']");
    await section.scrollIntoViewIfNeeded();
    const foto = (await section.getByRole("img", { name: FOTO_ALT }).boundingBox())!;
    const numero = (await section.getByText("24", { exact: true }).boundingBox())!;
    const citacao = (await section.locator("blockquote").boundingBox())!;
    expect(foto.y + foto.height).toBeLessThanOrEqual(numero.y);
    expect(numero.y).toBeLessThan(citacao.y);
    expect(foto.x).toBeGreaterThanOrEqual(0);
    expect(foto.x + foto.width).toBeLessThanOrEqual(390);
    // Recorte 4 : 5, com até 22 rem de largura no celular.
    expect(foto.width / foto.height).toBeCloseTo(0.8, 2);
    expect(foto.width).toBeLessThanOrEqual(352);
    // Sem rolagem lateral.
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
      390,
    );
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
