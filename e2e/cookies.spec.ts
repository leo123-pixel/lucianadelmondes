import AxeBuilder from "@axe-core/playwright";
import { expect, type Page, test } from "@playwright/test";
import { LANDINGS, PAGINAS_FIXAS } from "../src/lib/seo/paginas";
import { interceptarFerramentas } from "./ferramentas";

/** Navegador limpo: sem a escolha que o playwright.config.ts guarda para os outros testes. */
test.use({ storageState: { cookies: [], origins: [] } });

const CHAVE = "plenitude.cookies";
const PAGINAS = ["/", "/lp/avaliacao-auditiva", "/agendar"];
const VIEWPORTS = [
  { width: 1440, height: 900 },
  { width: 390, height: 844 },
];

const aviso = (page: Page) => page.getByRole("region", { name: "Aviso de cookies" });
const BOTOES = ["Aceitar todos", "Só os necessários", "Escolher"];

async function guardado(page: Page) {
  return page.evaluate((k) => JSON.parse(localStorage.getItem(k) ?? "null"), CHAVE);
}

async function guardar(page: Page, valor: object) {
  await page.evaluate(([k, v]) => localStorage.setItem(k, v), [CHAVE, JSON.stringify(valor)]);
}

test.describe("cookies", () => {
  // Com "Aceitar todos" as ferramentas carregam: nada sai para o Google nem para o Meta.
  test.beforeEach(async ({ page }) => {
    await interceptarFerramentas(page);
  });

  test("the notice shows on the site a landing and the booking page with three equal buttons", async ({
    page,
  }) => {
    for (const viewport of VIEWPORTS) {
      await page.setViewportSize(viewport);
      for (const path of PAGINAS) {
        await page.goto(path);
        const regiao = aviso(page);
        await expect(regiao, path).toBeVisible();
        await expect(regiao, path).toContainText("cookies");
        await expect(
          regiao.getByRole("link", { name: "Política de privacidade" }),
          path,
        ).toHaveAttribute("href", "/privacidade");
        const medidas = [];
        for (const nome of BOTOES) {
          const botao = regiao.getByRole("button", { name: nome });
          await expect(botao, `${path} ${nome}`).toBeVisible();
          medidas.push(
            await botao.evaluate((el) => {
              const r = el.getBoundingClientRect();
              const s = getComputedStyle(el);
              return {
                largura: Math.round(r.width),
                altura: Math.round(r.height),
                fundo: s.backgroundColor,
                cor: s.color,
                borda: s.borderColor,
                fonte: s.fontSize,
                peso: s.fontWeight,
              };
            }),
          );
        }
        // Mesmo tamanho e mesmo destaque nos três.
        expect(medidas[1], `${path} @${viewport.width}`).toEqual(medidas[0]);
        expect(medidas[2], `${path} @${viewport.width}`).toEqual(medidas[0]);
      }
    }
  });

  test("choose shows the two categories unchecked", async ({ page }) => {
    await page.goto("/");
    await aviso(page).getByRole("button", { name: "Escolher" }).click();
    const estatistica = aviso(page).getByRole("checkbox", { name: /^Estatística/ });
    const marketing = aviso(page).getByRole("checkbox", { name: /^Marketing/ });
    await expect(estatistica).not.toBeChecked();
    await expect(marketing).not.toBeChecked();
    await expect(aviso(page)).toContainText(
      "Google Analytics, para contar visitas e páginas vistas. Só depois do seu aceite.",
    );
    await expect(aviso(page)).toContainText(
      "Meta Pixel e Google Ads, para medir os anúncios. Só depois do seu aceite.",
    );
    await expect(aviso(page).getByRole("button", { name: "Salvar escolha" })).toBeVisible();
  });

  test("each button saves the choice and closes the notice", async ({ page }) => {
    const casos = [
      { botao: "Aceitar todos", esperado: { estatistica: true, marketing: true } },
      { botao: "Só os necessários", esperado: { estatistica: false, marketing: false } },
      { botao: "Salvar escolha", esperado: { estatistica: true, marketing: false } },
    ];
    await page.goto("/");
    for (const { botao, esperado } of casos) {
      await page.evaluate((k) => localStorage.removeItem(k), CHAVE);
      await page.reload();
      await expect(aviso(page)).toBeVisible();
      const antes = Date.now();
      if (botao === "Salvar escolha") {
        await aviso(page).getByRole("button", { name: "Escolher" }).click();
        await aviso(page)
          .getByRole("checkbox", { name: /^Estatística/ })
          .check();
      }
      await aviso(page).getByRole("button", { name: botao }).click();
      await expect(aviso(page), botao).toHaveCount(0);
      const escolha = await guardado(page);
      expect(escolha, botao).toMatchObject({ versao: 1, ...esperado });
      expect(Math.abs(new Date(escolha.data).getTime() - antes), botao).toBeLessThan(60_000);
      // O foco volta ao início do conteúdo.
      expect(await page.evaluate(() => document.activeElement?.id), botao).toBe("conteudo");
    }
  });

  test("the notice stays closed after a reload", async ({ page }) => {
    await page.goto("/");
    await aviso(page).getByRole("button", { name: "Só os necessários" }).click();
    await expect(aviso(page)).toHaveCount(0);
    await page.reload();
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await expect(aviso(page)).toHaveCount(0);
    // Também em outra página e na landing.
    await page.goto("/lp/avaliacao-auditiva");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await expect(aviso(page)).toHaveCount(0);
  });

  test("the notice comes back when the choice is 12 months old", async ({ page }) => {
    await page.goto("/");
    const umAno = new Date();
    umAno.setMonth(umAno.getMonth() - 12);
    // Quase 12 meses: ainda vale.
    const quase = new Date(umAno.getTime() + 24 * 3600_000);
    await guardar(page, {
      versao: 1,
      estatistica: true,
      marketing: false,
      data: quase.toISOString(),
    });
    await page.reload();
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await expect(aviso(page)).toHaveCount(0);
    // 12 meses: volta, como se não houvesse escolha.
    await guardar(page, {
      versao: 1,
      estatistica: true,
      marketing: false,
      data: umAno.toISOString(),
    });
    await page.reload();
    await expect(aviso(page)).toBeVisible();
    await expect(aviso(page).getByRole("button", { name: "Aceitar todos" })).toBeVisible();
  });

  test("preferences in the footer reopen the notice with the saved choice", async ({ page }) => {
    for (const path of ["/contato", "/lp/avaliacao-auditiva"]) {
      await page.goto(path);
      await aviso(page).getByRole("button", { name: "Escolher" }).click();
      await aviso(page)
        .getByRole("checkbox", { name: /^Marketing/ })
        .check();
      await aviso(page).getByRole("button", { name: "Salvar escolha" }).click();
      await expect(aviso(page)).toHaveCount(0);

      await page.reload();
      // O botão só age depois que o JavaScript da página carrega: tenta até ele responder.
      await expect(async () => {
        await page
          .getByRole("contentinfo")
          .getByRole("button", { name: "Preferências de cookies" })
          .click();
        await expect(aviso(page), path).toBeVisible({ timeout: 1000 });
      }).toPass();
      await expect(
        aviso(page).getByRole("checkbox", { name: /^Estatística/ }),
        path,
      ).not.toBeChecked();
      await expect(aviso(page).getByRole("checkbox", { name: /^Marketing/ }), path).toBeChecked();
      await expect(aviso(page).getByRole("button", { name: "Salvar escolha" })).toBeVisible();

      // Mudar a escolha pelas preferências troca o que fica guardado.
      await aviso(page)
        .getByRole("checkbox", { name: /^Marketing/ })
        .uncheck();
      await aviso(page).getByRole("button", { name: "Salvar escolha" }).click();
      await expect(aviso(page)).toHaveCount(0);
      expect(await guardado(page), path).toMatchObject({ estatistica: false, marketing: false });
      await page.evaluate((k) => localStorage.removeItem(k), CHAVE);
    }
  });

  test("the notice works by keyboard and has no axe violations", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    for (const viewport of VIEWPORTS) {
      await page.setViewportSize(viewport);
      for (const path of PAGINAS) {
        await page.goto(path);
        await expect(aviso(page)).toBeVisible();
        await page.evaluate(() => document.fonts.ready);
        for (const vista of ["inicio", "escolher"]) {
          if (vista === "escolher")
            await aviso(page).getByRole("button", { name: "Escolher" }).click();
          const { violations } = await new AxeBuilder({ page })
            .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
            .analyze();
          expect(
            violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`),
            `${path} ${vista} @${viewport.width}`,
          ).toEqual([]);
        }
      }
    }

    // Só com o teclado: o aviso é o primeiro alcançado, e a escolha se faz sem mouse.
    await page.setViewportSize(VIEWPORTS[0]!);
    await page.goto("/");
    await expect(aviso(page)).toBeVisible();
    const focado = () =>
      page.evaluate(() => {
        const el = document.activeElement as HTMLElement | null;
        return {
          dentro: !!el?.closest('[aria-label="Aviso de cookies"]'),
          texto: el?.innerText?.trim() || el?.getAttribute("aria-label") || "",
        };
      });
    await page.keyboard.press("Tab");
    expect(await focado()).toEqual({ dentro: true, texto: "Política de privacidade" });
    await page.keyboard.press("Tab");
    expect((await focado()).texto).toMatch(/Aceitar todos/i);
    await page.keyboard.press("Tab");
    expect((await focado()).texto).toMatch(/Só os necessários/i);
    await page.keyboard.press("Tab");
    expect((await focado()).texto).toMatch(/Escolher/i);
    await page.keyboard.press("Enter");
    // O foco segue para a primeira caixa.
    await expect(aviso(page).getByRole("checkbox", { name: /^Estatística/ })).toBeFocused();
    await page.keyboard.press("Space");
    await page.keyboard.press("Tab");
    await expect(aviso(page).getByRole("checkbox", { name: /^Marketing/ })).toBeFocused();
    await page.keyboard.press("Tab");
    await expect(aviso(page).getByRole("button", { name: "Salvar escolha" })).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(aviso(page)).toHaveCount(0);
    expect(await guardado(page)).toMatchObject({ estatistica: true, marketing: false });
    expect(await page.evaluate(() => document.activeElement?.id)).toBe("conteudo");
  });

  test("the notice has 44 px targets and 18 px text", async ({ page }) => {
    for (const viewport of VIEWPORTS) {
      await page.setViewportSize(viewport);
      for (const path of PAGINAS) {
        await page.goto(path);
        await expect(aviso(page)).toBeVisible();
        for (const vista of ["inicio", "escolher"]) {
          if (vista === "escolher")
            await aviso(page).getByRole("button", { name: "Escolher" }).click();
          const medidas = await aviso(page).evaluate((regiao) => {
            const alvos = [...regiao.querySelectorAll("a, button, label")].map((el) => {
              const r = el.getBoundingClientRect();
              return {
                alvo: (el as HTMLElement).innerText.trim().slice(0, 30),
                w: r.width,
                h: r.height,
              };
            });
            // Texto de leitura: os parágrafos e as frases das categorias.
            const textos = [...regiao.querySelectorAll("p, label")].map((el) => ({
              texto: (el as HTMLElement).innerText.trim().slice(0, 30),
              px: parseFloat(getComputedStyle(el).fontSize),
            }));
            return { alvos, textos };
          });
          const ctx = `${path} ${vista} @${viewport.width}`;
          expect(medidas.alvos.length, ctx).toBeGreaterThan(0);
          for (const a of medidas.alvos) {
            expect(a.w, `${ctx} ${a.alvo}`).toBeGreaterThanOrEqual(44);
            expect(a.h, `${ctx} ${a.alvo}`).toBeGreaterThanOrEqual(44);
          }
          expect(medidas.textos.length, ctx).toBeGreaterThan(0);
          for (const t of medidas.textos)
            expect(t.px, `${ctx} ${t.texto}`).toBeGreaterThanOrEqual(18);
        }
      }
    }
  });

  test("the notice has no animation with reduced motion", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    for (const viewport of VIEWPORTS) {
      await page.setViewportSize(viewport);
      await page.goto("/");
      await expect(aviso(page)).toBeVisible();
      for (const vista of ["inicio", "escolher"]) {
        if (vista === "escolher")
          await aviso(page).getByRole("button", { name: "Escolher" }).click();
        // Passar o mouse e focar não dispara movimento.
        const primeiro = aviso(page).getByRole("button").first();
        await primeiro.hover();
        await primeiro.focus();
        const movimento = await aviso(page).evaluate((regiao) => {
          const els = [regiao, ...regiao.querySelectorAll("*")];
          const comMovimento = els
            .map((el) => {
              const s = getComputedStyle(el);
              const duracoes = `${s.transitionDuration},${s.animationDuration}`
                .split(",")
                .map((d) => parseFloat(d) || 0);
              return {
                el: el.tagName + "." + (el as HTMLElement).innerText?.trim().slice(0, 20),
                animacao: s.animationName,
                duracao: Math.max(...duracoes),
                transform: s.transform,
              };
            })
            .filter((x) => x.animacao !== "none" || x.duracao > 0 || x.transform !== "none");
          const animacoes = regiao.getAnimations({ subtree: true }).length;
          return { comMovimento, animacoes };
        });
        expect(movimento, `${vista} @${viewport.width}`).toEqual({
          comMovimento: [],
          animacoes: 0,
        });
      }
    }
  });

  test("the notice leaves the whatsapp button visible and clickable", async ({ page }) => {
    for (const viewport of [
      ...VIEWPORTS,
      { width: 320, height: 640 },
      { width: 768, height: 1024 },
    ]) {
      await page.setViewportSize(viewport);
      for (const path of ["/", "/lp/avaliacao-auditiva", "/agendar"]) {
        await page.goto(path);
        const ctx = `${path} @${viewport.width}`;
        await expect(aviso(page), ctx).toBeVisible();
        for (const vista of ["inicio", "escolher"]) {
          if (vista === "escolher")
            await aviso(page).getByRole("button", { name: "Escolher" }).click();
          const whatsapp = page.locator("[data-whatsapp]").filter({ visible: true });
          await expect(whatsapp, ctx).toBeVisible();
          // Logo depois de abrir, a página ainda pode trocar o conteúdo do streaming (o botão
          // medido é trocado por outro igual): mede de novo até assentar.
          await expect(async () => {
            const caixaW = await whatsapp.boundingBox();
            const caixaA = await aviso(page).boundingBox();
            expect(caixaW, ctx).not.toBeNull();
            expect(caixaA, ctx).not.toBeNull();
            if (!caixaW || !caixaA) return;
            const cruza =
              caixaW.x < caixaA.x + caixaA.width &&
              caixaA.x < caixaW.x + caixaW.width &&
              caixaW.y < caixaA.y + caixaA.height &&
              caixaA.y < caixaW.y + caixaW.height;
            expect(cruza, `${ctx} ${vista}`).toBe(false);
            // Nada por cima do botão: o clique chega nele.
            await whatsapp.click({ trial: true, timeout: 1_000 });
            // A leitura segue: não é um modal, não há fundo escuro sobre a página, o aviso
            // ocupa no máximo 60% da altura e o que está acima dele é a própria página.
            await expect(page.getByRole("dialog"), ctx).toHaveCount(0, { timeout: 1_000 });
            expect(caixaA.height, `${ctx} ${vista}`).toBeLessThanOrEqual(viewport.height * 0.6 + 1);
            const acima = await page.evaluate(
              ([x, y]) => {
                const el = document.elementFromPoint(x!, y!);
                return {
                  noAviso: !!el?.closest('[aria-label="Aviso de cookies"]'),
                  naPagina: !!el?.closest("main, header, footer"),
                };
              },
              [viewport.width / 2, caixaA.y - 12],
            );
            expect(acima, `${ctx} ${vista}`).toEqual({ noAviso: false, naPagina: true });
          }, ctx).toPass({ timeout: 15_000 });
          // A página continua rolando com o aviso aberto.
          const antes = await page.evaluate(() => window.scrollY);
          await page.mouse.wheel(0, 300);
          await expect.poll(() => page.evaluate(() => window.scrollY), ctx).toBeGreaterThan(antes);
          await page.evaluate(() => window.scrollTo(0, 0));
        }
      }
    }
  });

  test("the notice leaves the end of the page readable", async ({ page }) => {
    for (const viewport of VIEWPORTS) {
      await page.setViewportSize(viewport);
      for (const path of ["/", "/contato", "/lp/avaliacao-auditiva", "/agendar"]) {
        await page.goto(path);
        await expect(aviso(page)).toBeVisible();
        for (const vista of ["inicio", "escolher"]) {
          if (vista === "escolher")
            await aviso(page).getByRole("button", { name: "Escolher" }).click();
          const ctx = `${path} ${vista} @${viewport.width}`;
          // Rolada até o fim, a linha de identificação e "Preferências de cookies" do rodapé
          // ficam inteiras na janela, acima do aviso, sem cruzar com ele.
          await expect
            .poll(async () => {
              await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
              return page.evaluate(() => {
                const regiao = document.querySelector('[aria-label="Aviso de cookies"]');
                const rodape = [...document.querySelectorAll("footer")].at(-1);
                const alvos = [
                  rodape?.querySelector("[data-identificacao]"),
                  rodape?.querySelector("[data-preferencias-cookies]"),
                ];
                if (!regiao || alvos.some((a) => !a)) return ["sem aviso ou rodapé"];
                const topo = regiao.getBoundingClientRect().top;
                return alvos
                  .map((el) => {
                    const r = el!.getBoundingClientRect();
                    const legivel = r.top >= 0 && r.bottom <= topo && r.height > 0;
                    return legivel ? "" : `${(el as HTMLElement).innerText.slice(0, 30)}`;
                  })
                  .filter(Boolean);
              });
            }, ctx)
            .toEqual([]);
        }
      }
    }
  });

  test("the whatsapp button leaves the end of the footer readable", async ({ page }) => {
    await page.goto("/");
    await guardar(page, {
      versao: 1,
      estatistica: false,
      marketing: false,
      data: new Date().toISOString(),
    });
    for (const width of [390, 768, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      for (const path of ["/", "/contato", "/lp/avaliacao-auditiva", "/agendar"]) {
        await page.goto(path);
        await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
        await expect(aviso(page)).toHaveCount(0);
        const ctx = `${path} @${width}`;
        const whatsapp = page.locator("[data-whatsapp]").filter({ visible: true });
        const preferencias = page
          .getByRole("contentinfo")
          .getByRole("button", { name: "Preferências de cookies" });
        // Logo depois do título, a página ainda pode trocar o conteúdo do streaming e crescer
        // (o rodapé sai da tela, o botão medido é trocado): rola e mede de novo até assentar.
        await expect(async () => {
          await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
          await expect(whatsapp, ctx).toBeVisible({ timeout: 1_000 });
          await expect(preferencias, ctx).toBeInViewport({ ratio: 1, timeout: 1_000 });
          const w = await whatsapp.boundingBox();
          const p = await preferencias.boundingBox();
          expect(w, ctx).not.toBeNull();
          expect(p, ctx).not.toBeNull();
          if (!w || !p) return;
          const cruza =
            w.x < p.x + p.width &&
            p.x < w.x + w.width &&
            w.y < p.y + p.height &&
            p.y < w.y + w.height;
          expect(cruza, ctx).toBe(false);
          // E nada do rodapé fica sob o botão.
          const sob = await page.evaluate(() => {
            const botao = [...document.querySelectorAll("[data-whatsapp]")].find(
              (el) => el.getClientRects().length > 0,
            )!;
            const b = botao.getBoundingClientRect();
            const rodape = [...document.querySelectorAll("footer")].at(-1)!;
            return [...rodape.querySelectorAll("p, a, button, span, address")]
              .filter((el) => (el as HTMLElement).innerText?.trim())
              .filter((el) => {
                const r = el.getBoundingClientRect();
                return (
                  r.width > 0 &&
                  r.left < b.right &&
                  b.left < r.right &&
                  r.top < b.bottom &&
                  b.top < r.bottom
                );
              })
              .map((el) => (el as HTMLElement).innerText.trim().slice(0, 30));
          });
          expect(sob, ctx).toEqual([]);
        }, ctx).toPass({ timeout: 15_000 });
      }
    }
  });

  test("with storage blocked the notice comes back on each page", async ({ page }) => {
    // Navegador que não deixa ler nem gravar: a escolha nunca fica guardada.
    await page.addInitScript(() => {
      Object.defineProperty(window, "localStorage", {
        configurable: true,
        get() {
          throw new DOMException("bloqueado", "SecurityError");
        },
      });
    });
    const pedidos = await interceptarFerramentas(page);
    await page.goto("/");
    await expect(aviso(page)).toBeVisible();
    await aviso(page).getByRole("button", { name: "Aceitar todos" }).click();
    await expect(aviso(page)).toHaveCount(0);
    // Pelo menu, sem recarregar: o aviso volta.
    await page
      .getByRole("banner")
      .getByRole("link", { name: "A clínica", exact: true })
      .filter({ visible: true })
      .first()
      .click();
    await expect(page).toHaveURL(/\/a-clinica$/);
    await expect(aviso(page)).toBeVisible();
    // E nenhuma ferramenta, mesmo depois de "Aceitar todos".
    await page.waitForLoadState("networkidle");
    expect(pedidos.map((p) => p.url.href)).toEqual([]);
  });

  // E14 (LN-01, AC 6): o aviso vem no HTML e um script do head decide antes da pintura.
  test("the notice is painted before the page scripts run", async ({ page }) => {
    await page.route("**/_next/static/chunks/*.js*", (rota) => rota.abort());
    for (const path of PAGINAS) {
      await page.goto(path);
      await expect(aviso(page), path).toBeVisible();
      await expect(aviso(page), path).toContainText("Usamos cookies necessários");
    }
  });

  test("the notice never flashes for who already chose", async ({ page }) => {
    const escolha = {
      versao: 1,
      estatistica: false,
      marketing: false,
      data: new Date().toISOString(),
    };
    await page.goto("/");
    await guardar(page, escolha);
    // Só com o HTML, sem os scripts da página: o CSS já o esconde.
    await page.route("**/_next/static/chunks/*.js*", (rota) => rota.abort());
    for (const path of PAGINAS) {
      await page.goto(path);
      await expect(page.locator("[data-aviso-cookies]"), path).toBeHidden();
    }
    // Com os scripts, ele sai da página.
    await page.unroute("**/_next/static/chunks/*.js*");
    for (const path of PAGINAS) {
      await page.goto(path);
      await expect(page.locator("[data-aviso-cookies]"), path).toHaveCount(0);
    }
  });

  test("without javascript the page shows and the notice stays hidden", async ({
    browser,
    request,
  }) => {
    const contexto = await browser.newContext({ javaScriptEnabled: false });
    const page = await contexto.newPage();
    // Todas as rotas públicas: as do sitemap e as landings.
    const sitemap = await (await request.get("/sitemap.xml")).text();
    const doSitemap = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(
      (m) => new URL(m[1]!).pathname,
    );
    expect(doSitemap).toEqual(expect.arrayContaining([...PAGINAS_FIXAS]));
    for (const path of [...doSitemap, ...LANDINGS]) {
      await page.goto(path);
      await expect(page.getByRole("heading", { level: 1 }), path).toBeVisible();
      await expect(page.locator("[data-aviso-cookies]"), path).toBeHidden();
    }
    await contexto.close();
  });
});
