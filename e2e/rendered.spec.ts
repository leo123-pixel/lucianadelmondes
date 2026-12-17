import { expect, type Page, test } from "@playwright/test";
import { FONT_SCALE_KEY } from "../src/components/site/font-size-toggle";
import { findForbiddenTerms } from "../src/lib/compliance/forbidden-terms";

/** Páginas que existem nesta etapa. Cada regra vale para todas. */
const PAGES = [
  "/",
  "/a-clinica",
  "/aparelhos-auditivos",
  "/aparelhos-auditivos/beltone-serene",
  "/aparelhos-auditivos/apps-e-acessorios",
  "/servicos",
  "/servicos/avaliacao-auditiva",
  "/servicos/adaptacao-de-aparelho-auditivo",
  "/servicos/manutencao-e-acompanhamento",
  "/servicos/tampoes-personalizados",
  "/duvidas",
  "/contato",
  "/privacidade",
  "/lp/avaliacao-auditiva",
  "/lp/aparelhos-auditivos",
  "/agendar",
  "/design-system",
];
const VIEWPORTS = [
  { width: 1440, height: 900 },
  { width: 390, height: 844 },
];

async function eachPage(page: Page, check: (path: string) => Promise<void>) {
  for (const viewport of VIEWPORTS) {
    await page.setViewportSize(viewport);
    for (const path of PAGES) {
      await page.goto(path);
      await page.evaluate(() => document.fonts.ready);
      await check(`${path} @${viewport.width}`);
    }
  }
}

/** Funções de cor que rodam dentro da página. */
const COLOR_HELPERS = `
  window.__parse = (c) => {
    const m = c.match(/^rgba?\\(([^)]+)\\)$/);
    if (!m) {
      // oklab(), color-mix() e afins: o canvas converte para sRGB.
      const ctx = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
      ctx.clearRect(0, 0, 1, 1);
      ctx.fillStyle = "rgba(0, 0, 0, 0)";
      ctx.fillStyle = c;
      ctx.fillRect(0, 0, 1, 1);
      const [r, g, b, a] = ctx.getImageData(0, 0, 1, 1).data;
      if (a === 0 && !/transparent|\\/ ?0\\)$|, ?0\\)$/.test(c)) return null;
      return { r, g, b, a: a / 255 };
    }
    const [r, g, b, a = 1] = m[1].split(/[ ,/]+/).filter(Boolean).map(Number);
    return { r, g, b, a };
  };
  window.__lum = ({ r, g, b }) => {
    const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; };
    return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
  };
  window.__contrast = (x, y) => {
    const [a, b] = [window.__lum(x), window.__lum(y)].sort((p, q) => q - p);
    return (a + 0.05) / (b + 0.05);
  };
  /** Fundo opaco efetivo: sobe até o primeiro fundo sem transparência. */
  window.__background = (el) => {
    for (let n = el; n; n = n.parentElement) {
      const c = window.__parse(getComputedStyle(n).backgroundColor);
      if (c && c.a >= 0.99) return c;
    }
    return window.__parse(getComputedStyle(document.body).backgroundColor) ?? { r: 255, g: 255, b: 255, a: 1 };
  };
  /** Elementos visíveis com texto próprio (não só de filhos). */
  window.__textElements = () =>
    [...document.querySelectorAll("body *")].filter((el) => {
      if (!el.checkVisibility({ opacityProperty: true, visibilityProperty: true })) return false;
      if (el.closest(".sr-only, [aria-hidden='true'], svg")) return false;
      return [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim().length > 0);
    });
`;

test.describe("rendered", () => {
  test.beforeEach(async ({ page }) => {
    await page.addInitScript(COLOR_HELPERS);
  });

  test("headings use Cinzel uppercase weight 400", async ({ page }) => {
    await eachPage(page, async (where) => {
      const headings = await page.$$eval("h1, h2, h3, h4, h5, h6", (els) =>
        els.map((el) => {
          const s = getComputedStyle(el);
          return {
            text: el.textContent?.trim().slice(0, 30),
            family: s.fontFamily,
            transform: s.textTransform,
            weight: s.fontWeight,
          };
        }),
      );
      expect(headings.length, where).toBeGreaterThan(0);
      for (const h of headings) {
        expect(h.family, `${where} ${h.text}`).toMatch(/^"?Cinzel/);
        expect(h.transform, `${where} ${h.text}`).toBe("uppercase");
        expect(h.weight, `${where} ${h.text}`).toBe("400");
      }
    });
  });

  test("body text is at least 18px", async ({ page }) => {
    await eachPage(page, async (where) => {
      // Texto de leitura é o que está em Cormorant Garamond; Jost é interface e rótulo.
      const small = await page.evaluate(() =>
        window
          .__textElements()
          .filter((el) => /Cormorant/.test(getComputedStyle(el).fontFamily))
          .map((el) => ({
            text: el.textContent?.trim().slice(0, 40),
            size: parseFloat(getComputedStyle(el).fontSize),
          }))
          .filter((t) => t.size < 18),
      );
      expect(small, where).toEqual([]);
      // E a página tem texto de leitura de verdade para medir.
      const reading = await page.evaluate(
        () =>
          window.__textElements().filter((el) => /Cormorant/.test(getComputedStyle(el).fontFamily))
            .length,
      );
      expect(reading, where).toBeGreaterThan(0);
    });
  });

  test("no ouro text on a light surface", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await eachPage(page, async (where) => {
      const offenders = await page.evaluate(() => {
        const ouro = { r: 214, g: 169, b: 76 };
        const near = (a: { r: number; g: number; b: number }, b: typeof ouro) =>
          Math.abs(a.r - b.r) + Math.abs(a.g - b.g) + Math.abs(a.b - b.b) < 12;
        return window
          .__textElements()
          .filter((el) => {
            const color = window.__parse(getComputedStyle(el).color);
            if (!color || !near(color, ouro)) return false;
            // Superfície clara: fundo efetivo com luminância alta (off-white, branco).
            return window.__lum(window.__background(el)) > 0.6;
          })
          .map((el) => el.textContent?.trim().slice(0, 40));
      });
      expect(offenders, where).toEqual([]);
    });
  });

  test("assinatura appears at most once per page", async ({ page }) => {
    await eachPage(page, async (where) => {
      expect(await page.locator("[data-assinatura]").count(), where).toBeLessThanOrEqual(1);
      // A Italianno só aparece dentro da Assinatura.
      const loose = await page.evaluate(() =>
        window
          .__textElements()
          .filter(
            (el) =>
              /Italianno/.test(getComputedStyle(el).fontFamily) && !el.closest("[data-assinatura]"),
          )
          .map((el) => el.textContent?.trim()),
      );
      expect(loose, where).toEqual([]);
    });
  });

  test("every button and link is at least 44px", async ({ page }) => {
    await eachPage(page, async (where) => {
      const small = await page.$$eval(
        "a[href], button, summary, [role='button'], input, select, textarea",
        (els) =>
          els
            .filter((el) => el.checkVisibility({ visibilityProperty: true }))
            .map((el) => {
              const r = el.getBoundingClientRect();
              return {
                el: `${el.tagName.toLowerCase()} ${(el.textContent || el.getAttribute("aria-label") || "").trim().slice(0, 30)}`,
                w: Math.round(r.width),
                h: Math.round(r.height),
              };
            })
            .filter((t) => t.w < 44 || t.h < 44),
      );
      expect(small, where).toEqual([]);
    });
  });

  test("focus ring is visible with 3 to 1 contrast", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    for (const viewport of VIEWPORTS) {
      await page.setViewportSize(viewport);
      await page.goto("/design-system");
      // A página chega em partes (streaming): conta só depois que todas chegaram.
      await page.waitForLoadState("networkidle");
      await page.evaluate(() => document.fonts.ready);
      // Quantos elementos a página oferece ao Tab: o laço precisa passar por todos.
      const tabbable = await page.evaluate(
        () =>
          [
            ...document.querySelectorAll<HTMLElement>(
              "a[href], button:not([disabled]), input:not([disabled]), select, textarea, summary, [tabindex]",
            ),
          ].filter((el) => el.tabIndex >= 0 && el.checkVisibility()).length,
      );
      await page.evaluate(() => {
        (window as unknown as { __focusSeen: Element[] }).__focusSeen = [];
      });
      const visited: { surface: string; footer: boolean }[] = [];
      for (let i = 0; i < tabbable + 10; i++) {
        await page.keyboard.press("Tab");
        const ring = await page.evaluate(() => {
          const el = document.activeElement as HTMLElement | null;
          if (!el || el === document.body) return null;
          // Identifica pelo próprio elemento, não pelo texto: dois links iguais contam dois.
          const seen = (window as unknown as { __focusSeen: Element[] }).__focusSeen;
          if (seen.includes(el)) return { repeat: true as const };
          seen.push(el);
          const s = getComputedStyle(el);
          const outline = window.__parse(s.outlineColor);
          const bg = window.__background(el.parentElement ?? el);
          return {
            repeat: false as const,
            id: `${el.tagName}:${(el.textContent || el.getAttribute("aria-label") || "").trim().slice(0, 30)}`,
            surface: el.closest<HTMLElement>("[data-surface]")?.dataset.surface ?? "",
            footer: !!el.closest("footer"),
            style: s.outlineStyle,
            width: parseFloat(s.outlineWidth),
            contrast: outline ? window.__contrast(outline, bg) : 0,
          };
        });
        if (!ring) continue;
        if (ring.repeat) break; // voltou ao primeiro
        visited.push({ surface: ring.surface, footer: ring.footer });
        const where = `@${viewport.width} ${ring.id}`;
        expect(ring.style, where).not.toBe("none");
        expect(ring.width, where).toBeGreaterThanOrEqual(2);
        expect(ring.contrast, where).toBeGreaterThanOrEqual(3);
      }
      const where = `@${viewport.width}`;
      expect(visited.length, where).toBe(tabbable);
      expect(
        visited.some((v) => v.footer),
        where,
      ).toBe(true);
      expect(
        visited.some((v) => v.surface === "light"),
        where,
      ).toBe(true);
      expect(
        visited.some((v) => v.surface === "dark"),
        where,
      ).toBe(true);
    }
  });

  test("no horizontal overflow at 320px with the larger font", async ({ page }) => {
    await page.addInitScript((key) => localStorage.setItem(key, "lg"), FONT_SCALE_KEY);
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.setViewportSize({ width: 320, height: 800 });
    for (const path of PAGES) {
      await page.goto(path);
      await page.evaluate(() => document.fonts.ready);
      const result = await page.evaluate(() => {
        const width = document.documentElement.clientWidth;
        const wide = [...document.querySelectorAll<HTMLElement>("main *, header *, footer *")]
          .filter((el) => el.getBoundingClientRect().right > width + 0.5)
          .slice(0, 6)
          .map((el) => `${el.tagName}.${String(el.className).slice(0, 50)}`);
        return {
          scale: document.documentElement.dataset.fontScale,
          rootSize: parseFloat(getComputedStyle(document.documentElement).fontSize),
          width,
          scroll: document.documentElement.scrollWidth,
          wide,
        };
      });
      expect(result.scale, path).toBe("lg");
      expect(result.rootSize, path).toBeCloseTo(18, 1);
      expect(result.scroll, `${path} ${result.wide.join(" | ")}`).toBeLessThanOrEqual(result.width);
    }
  });

  test("hero button reads the short label on one centred line on mobile", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/design-system");
    await page.evaluate(() => document.fonts.ready);
    const hero = page.locator("section", { has: page.locator("#ds-titulo") });
    const button = hero.getByRole("link", { name: "Agende sua avaliação", exact: true });
    await expect(button).toBeVisible();
    const box = await button.evaluate((el) => {
      const label = [...el.querySelectorAll("span")].find((s) => s.checkVisibility())!;
      const range = document.createRange();
      range.selectNodeContents(label);
      const tops = new Set([...range.getClientRects()].map((r) => Math.round(r.top)));
      const text = label.getBoundingClientRect();
      const arrow = el.querySelector<SVGElement>("[data-arrow]");
      const own = el.getBoundingClientRect();
      // O conteúdo visível (rótulo, e a seta quando aparece) fica no meio do botão.
      const end = arrow?.checkVisibility() ? arrow.getBoundingClientRect().right : text.right;
      const left = text.left - own.left;
      const right = own.right - end;
      return { lines: tops.size, text: label.textContent, left, right, height: own.height };
    });
    expect(box.text).toBe("Agende sua avaliação");
    expect(box.lines).toBe(1);
    expect(box.height).toBeLessThanOrEqual(56);
    expect(Math.abs(box.left - box.right)).toBeLessThanOrEqual(2);

    // A partir de 640 px volta o rótulo inteiro.
    await page.setViewportSize({ width: 1440, height: 900 });
    await expect(
      hero.getByRole("link", { name: "Agende sua avaliação auditiva", exact: true }),
    ).toBeVisible();
  });

  test("hero arrow shows only from 640px", async ({ page }) => {
    await page.goto("/design-system");
    const arrow = page
      .locator("section", { has: page.locator("#ds-titulo") })
      .locator('a[href="/agendar"] [data-arrow]');
    for (const [width, visible] of [
      [390, false],
      [639, false],
      [640, true],
      [1440, true],
    ] as const) {
      await page.setViewportSize({ width, height: 900 });
      await expect(arrow, `@${width}`).toBeVisible({ visible });
    }
  });

  test("dark card queixa shows its link only from 768px", async ({ page }) => {
    await page.goto("/design-system");
    const card = page.locator('[data-card-queixa][data-tone="dark"]');
    for (const [width, visible] of [
      [390, false],
      [767, false],
      [768, true],
      [1440, true],
    ] as const) {
      await page.setViewportSize({ width, height: 900 });
      await expect(
        card.getByRole("link", { name: "Vamos entender juntos" }),
        `@${width}`,
      ).toBeVisible({
        visible,
      });
      // O cartão continua lá, só o link some.
      await expect(card, `@${width}`).toBeVisible();
    }
  });

  test("featured card servico shows the short text on mobile", async ({ page }) => {
    await page.goto("/design-system");
    const card = page.locator('[data-card-servico="destaque"]');
    const visibleTexts = () =>
      card
        .locator("p")
        .evaluateAll((els) =>
          els.filter((el) => el.checkVisibility()).map((el) => el.textContent?.trim()),
        );
    await page.setViewportSize({ width: 390, height: 844 });
    expect(await visibleTexts()).toEqual(["Antes de tratar, entender."]);
    await page.setViewportSize({ width: 1440, height: 900 });
    expect(await visibleTexts()).toEqual([
      "Antes de tratar, entender. Audiometria e exames complementares com tempo para ouvir a sua história e explicar cada resultado.",
    ]);
  });

  test("audiograma draws the points only from 768px", async ({ page }) => {
    await page.goto("/design-system");
    const audiograma = page.locator("[data-audiograma]");
    const drawn = () =>
      audiograma.evaluate((el) => ({
        points: [...el.querySelectorAll("circle")].filter(
          (c) => c.getBoundingClientRect().width > 0,
        ).length,
        curve: [...el.querySelectorAll("path")].some((p) => p.getBoundingClientRect().width > 0),
      }));
    await page.setViewportSize({ width: 390, height: 844 });
    expect(await drawn()).toEqual({ points: 0, curve: true });
    await page.setViewportSize({ width: 767, height: 900 });
    expect(await drawn()).toEqual({ points: 0, curve: true });
    await page.setViewportSize({ width: 768, height: 900 });
    expect(await drawn()).toEqual({ points: 6, curve: true });
  });

  test("no page contains Dra", async ({ page }) => {
    await eachPage(page, async (where) => {
      const text = await page.evaluate(
        () =>
          `${document.title}\n${document.body.textContent ?? ""}\n${[...document.querySelectorAll("[aria-label], [alt], meta[content]")].map((el) => el.getAttribute("aria-label") ?? el.getAttribute("alt") ?? el.getAttribute("content")).join("\n")}`,
      );
      // A mesma função da CI e do admin: pega "Dra", "DRA." e "Drª".
      const dra = findForbiddenTerms(text).filter((hit) => hit.term === "Dra.");
      expect(dra, where).toEqual([]);
    });
  });

  test("faixa pauses on hover and focus", async ({ page }) => {
    await page.setViewportSize(VIEWPORTS[0]);
    await page.goto("/design-system");
    const faixa = page.locator("[data-faixa-queixas]");
    const state = () =>
      faixa.evaluate((el) => el.querySelector(".anim-faixa")!.getAnimations()[0]?.playState);

    await page.mouse.move(0, 0);
    expect(await state()).toBe("running");
    await faixa.hover();
    expect(await state()).toBe("paused");
    await page.mouse.move(0, 0);
    expect(await state()).toBe("running");

    // Pelo teclado: Tab até a faixa.
    for (let i = 0; i < 40; i++) {
      await page.keyboard.press("Tab");
      if (await faixa.evaluate((el) => el === document.activeElement)) break;
    }
    await expect(faixa).toBeFocused();
    expect(await state()).toBe("paused");
    await page.keyboard.press("Tab");
    expect(await state()).toBe("running");
  });

  test("reduced motion runs no animation", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await eachPage(page, async (where) => {
      // Passa pela página inteira e pelos estados de hover para acordar tudo o que anima.
      await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
      await page.evaluate(() => window.scrollTo(0, 0));
      // Só links visíveis: `/agendar` tem o link do aviso sem JavaScript, oculto com JS.
      const buttons = page.locator("main a[href]:visible");
      if ((await buttons.count()) > 0) await buttons.first().hover();
      const running = await page.evaluate(() =>
        document.getAnimations().map((a) => (a as CSSAnimation).animationName ?? a.id),
      );
      expect(running, where).toEqual([]);
      const timed = await page.evaluate(
        () =>
          [...document.querySelectorAll("*")]
            .map((el) => getComputedStyle(el))
            .filter(
              (s) =>
                s.animationName !== "none" ||
                s.transitionDuration.split(",").some((d) => parseFloat(d) > 0),
            ).length,
      );
      expect(timed, where).toBe(0);
    });
  });

  test("reveal uses the view timeline", async ({ page }) => {
    await page.goto("/design-system");
    expect(await page.evaluate(() => CSS.supports("animation-timeline: view()"))).toBe(true);
    const reveals = await page.$$eval(".reveal", (els) =>
      els.map((el) => {
        const s = getComputedStyle(el);
        return { name: s.animationName, timeline: s.getPropertyValue("animation-timeline") };
      }),
    );
    expect(reveals.length).toBeGreaterThan(0);
    for (const r of reveals) expect(r).toEqual({ name: "revela", timeline: "view()" });

    // Um bloco abaixo da dobra aparece quando entra na tela.
    const last = page.locator(".reveal").last();
    const opacity = () => last.evaluate((el) => Number(getComputedStyle(el).opacity));
    expect(await opacity()).toBeLessThan(0.5);
    await last.scrollIntoViewIfNeeded();
    await page.evaluate(() => window.scrollBy(0, 300));
    await expect.poll(opacity).toBeGreaterThan(0.95);
  });

  test("font scale is applied before first paint after reload", async ({ page }) => {
    await page.goto("/design-system");
    await page.getByRole("button", { name: "A+, aumentar o tamanho do texto" }).click();
    await expect(page.locator("html")).toHaveAttribute("data-font-scale", "lg");

    // O primeiro requestAnimationFrame roda antes da primeira pintura.
    await page.addInitScript(() => {
      requestAnimationFrame(() => {
        (window as unknown as { __firstFrame: string }).__firstFrame = getComputedStyle(
          document.documentElement,
        ).fontSize;
      });
    });
    await page.reload();
    await expect
      .poll(() =>
        page.evaluate(() => (window as unknown as { __firstFrame?: string }).__firstFrame),
      )
      .toBe("18px");

    // Segundo clique volta a 100% e a escolha também sobrevive ao recarregar.
    await page.getByRole("button", { name: "A+, aumentar o tamanho do texto" }).click();
    await page.reload();
    await expect
      .poll(() =>
        page.evaluate(() => (window as unknown as { __firstFrame?: string }).__firstFrame),
      )
      .toBe("16px");
  });

  test("header and whatsapp work without javascript", async ({ browser }) => {
    const context = await browser.newContext({ javaScriptEnabled: false });
    const page = await context.newPage();

    // Desktop: o menu do Header navega.
    await page.setViewportSize(VIEWPORTS[0]);
    await page.goto("/design-system");
    const nav = page.getByRole("navigation", { name: "Principal" });
    await nav.getByRole("link", { name: "Serviços" }).click();
    await expect(page).toHaveURL(/\/servicos$/);

    // Mobile: o menu abre (details/summary) e o link navega.
    await page.setViewportSize(VIEWPORTS[1]);
    await page.goto("/design-system");
    await page.locator("header summary").click();
    const menuLink = page.locator("header details").getByRole("link", { name: "Contato" });
    await expect(menuLink).toBeVisible();
    await menuLink.click();
    await expect(page).toHaveURL(/\/contato$/);

    // WhatsApp: é um link comum para o wa.me.
    await page.goto("/design-system");
    const whatsapp = page.locator("[data-whatsapp]");
    await expect(whatsapp).toBeVisible();
    await expect(whatsapp).toHaveAttribute("href", /^https:\/\/wa\.me\/5567991272015\?text=/);
    await context.close();
  });

  test("no horizontal overflow at 320px", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 700 });
    for (const path of PAGES) {
      await page.goto(path);
      await page.evaluate(() => document.fonts.ready);
      const { scroll, client } = await page.evaluate(() => ({
        scroll: document.documentElement.scrollWidth,
        client: document.documentElement.clientWidth,
      }));
      expect(scroll, path).toBeLessThanOrEqual(client);
    }
  });

  test("audiograma points are filled with the raised surface", async ({ page }) => {
    await page.goto("/design-system");
    const fills = await page.$$eval("[data-audiograma] svg circle", (circles) =>
      circles.map((c) => getComputedStyle(c).fill),
    );
    expect(fills).toHaveLength(6);
    const raised = await page.$eval("[data-audiograma]", (el) =>
      getComputedStyle(el).getPropertyValue("background-color"),
    );
    for (const fill of fills) {
      expect(fill).not.toBe("rgb(0, 0, 0)");
      // Mesma cor do fundo do painel: o ponto parece vazado, como na captura.
      expect(fill).toBe(raised);
    }
  });

  test("destaque is a filled ouro pill", async ({ page }) => {
    await eachPage(page, async (where) => {
      if (!where.startsWith("/design-system")) return;
      const pills = await page.$$eval("[data-destaque]", (els) =>
        els.map((el) => {
          const s = getComputedStyle(el);
          return {
            text: el.textContent,
            bg: s.backgroundColor,
            color: s.color,
            pill: parseFloat(s.borderTopLeftRadius) >= el.getBoundingClientRect().height / 2,
          };
        }),
      );
      expect(pills.length, where).toBeGreaterThan(0);
      for (const pill of pills) {
        expect(pill, where).toEqual({
          text: "Em destaque",
          bg: "rgb(214, 169, 76)",
          color: "rgb(29, 29, 28)",
          pill: true,
        });
      }
    });
  });

  test("card queixa keeps the number on the sentence line on mobile", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    const layout = async () =>
      page.$$eval("[data-card-queixa]", (cards) =>
        cards.map((card) => {
          const n = card.querySelector("[data-numero]")!.getBoundingClientRect();
          const p = card.querySelector("p")!.getBoundingClientRect();
          return {
            sameLine: Math.abs(n.top - p.top) < 12 && n.right <= p.left,
            above: n.bottom <= p.top,
          };
        }),
      );

    await page.setViewportSize(VIEWPORTS[1]);
    await page.goto("/design-system");
    const mobile = await layout();
    expect(mobile).toHaveLength(6);
    for (const card of mobile) expect(card).toEqual({ sameLine: true, above: false });

    await page.setViewportSize(VIEWPORTS[0]);
    await page.goto("/design-system");
    for (const card of await layout()) expect(card).toEqual({ sameLine: false, above: true });
  });

  test("footer follows the capture on desktop and mobile", async ({ page }) => {
    const visibleTexts = (selector: string) =>
      page.$$eval(selector, (els) =>
        els
          .filter((el) => el.checkVisibility({ visibilityProperty: true }))
          .map((el) => (el as HTMLElement).innerText.replace(/\s+/g, " ").trim()),
      );

    await page.setViewportSize(VIEWPORTS[0]);
    await page.goto("/design-system");
    const footer = page.getByRole("contentinfo");
    await expect(footer.getByRole("navigation", { name: "Rodapé" })).toBeVisible();
    expect(await visibleTexts("footer [data-footer-nav] > *")).toEqual([
      "NAVEGAÇÃO",
      "A CLÍNICA",
      "SERVIÇOS",
      "BLOG",
      "DÚVIDAS",
    ]);
    expect(await visibleTexts("footer [data-footer-atendimento] > *")).toEqual([
      "ATENDIMENTO",
      "WhatsApp (67) 99127-2015",
      "contato@plenitudecentroauditivo.com.br",
      "Rua da Paz, 468, Jardim dos Estados, Campo Grande/MS",
      "Teleconsulta para todo o MS",
    ]);
    expect(await visibleTexts("footer [data-footer-redes] > *")).toEqual([
      "REDES",
      "Instagram @lucianacdelmondes",
      "Fixo (67) 3301-9858",
      "Representante oficial Beltone",
    ]);
    await expect(footer.locator("[data-footer-brand]")).toContainText(
      "Ouvir bem é voltar ao que importa.",
    );
    // "Preferências de cookies" reabre o aviso de cookies (E13, CK-01 AC 6).
    expect(await visibleTexts("footer [data-legal] ~ p")).toEqual([
      "Política de privacidade · © 2026",
      "Preferências de cookies",
    ]);

    // No celular, as mesmas informações numa coluna (AD-025, decisão do usuário).
    await page.setViewportSize(VIEWPORTS[1]);
    await page.goto("/design-system");
    await expect(footer.getByRole("navigation", { name: "Rodapé" })).toBeVisible();
    await expect(footer.getByText("Ouvir bem é voltar ao que importa.")).toBeVisible();
    expect(await visibleTexts("footer [data-footer-nav] > *")).toEqual([
      "NAVEGAÇÃO",
      "A CLÍNICA",
      "SERVIÇOS",
      "BLOG",
      "DÚVIDAS",
    ]);
    expect(
      await visibleTexts("footer [data-footer-atendimento] > *, footer [data-footer-redes] > *"),
    ).toEqual([
      "ATENDIMENTO",
      "WhatsApp (67) 99127-2015",
      "contato@plenitudecentroauditivo.com.br",
      "Rua da Paz, 468, Jardim dos Estados, Campo Grande/MS",
      "Teleconsulta para todo o MS",
      "REDES",
      "Instagram @lucianacdelmondes",
      "Fixo (67) 3301-9858",
      "Representante oficial Beltone",
    ]);
    const legal = await visibleTexts("footer [data-legal], footer [data-legal] ~ p");
    expect(legal).toEqual([
      "Plenitude Centro Auditivo · CNPJ 66.299.768/0001-16 · Luciana Delmondes, Fonoaudióloga · Política de privacidade",
      "Preferências de cookies",
    ]);
  });
});

declare global {
  interface Window {
    __parse(c: string): { r: number; g: number; b: number; a: number } | null;
    __lum(c: { r: number; g: number; b: number }): number;
    __contrast(
      a: { r: number; g: number; b: number },
      b: { r: number; g: number; b: number },
    ): number;
    __background(el: Element): { r: number; g: number; b: number; a: number };
    __textElements(): Element[];
  }
}
