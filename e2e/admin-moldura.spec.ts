import AxeBuilder from "@axe-core/playwright";
import { type Browser, expect, type Page, test } from "@playwright/test";
import { apagarContas, type ContaDeTeste, criarConta, entrar } from "./admin";

/**
 * A moldura do painel no navegador (AU-06): o menu lateral da captura 11 a 1440 px, o menu
 * do celular, teclado, axe, medidas e os títulos das seções, com uma conta de equipe criada
 * no próprio teste.
 */

const CAPTURA = { width: 1440, height: 1182 };
const FOTO = ".specs/features/e07-admin-acesso/captures/admin-painel.running.png";
const SECOES = [
  { caminho: "/admin/agenda", nome: "Agenda" },
  { caminho: "/admin/vitrine", nome: "Vitrine" },
  { caminho: "/admin/leads", nome: "Leads" },
] as const;

const contas: ContaDeTeste[] = [];
test.afterEach(async () => {
  await apagarContas(contas.splice(0));
});

/** Uma janela do tamanho dado, já dentro do painel com uma conta nova. */
async function painel(browser: Browser, viewport: { width: number; height: number }) {
  const conta = await criarConta({ nome: "Luciana Moldura" });
  contas.push(conta);
  const contexto = await browser.newContext({ viewport, deviceScaleFactor: 1 });
  const page = await contexto.newPage();
  await entrar(page, conta);
  return { page, conta, contexto };
}

const lateral = (page: Page) => page.locator("[data-menu-lateral]");
const navLateral = (page: Page) => page.getByRole("navigation", { name: "Painel", exact: true });

async function caixa(page: Page, seletor: ReturnType<Page["locator"]>) {
  const box = await seletor.boundingBox();
  expect(box, "elemento visível").not.toBeNull();
  return box!;
}

/** Os canais 0 a 255 de `rgb(...)` ou `color(srgb ...)`. */
function rgb(cor: string): number[] {
  const srgb = cor.match(/^color\(srgb ([\d.]+) ([\d.]+) ([\d.]+)/);
  if (srgb) return srgb.slice(1, 4).map((c) => Math.round(Number(c) * 255));
  return (cor.match(/\d+(\.\d+)?/g) ?? []).slice(0, 3).map(Number);
}

const estilo = (page: Page, seletor: ReturnType<Page["locator"]>, prop: string) =>
  seletor.evaluate((el, p) => getComputedStyle(el).getPropertyValue(p), prop);

test.describe("admin moldura", () => {
  test("the side menu at 1440 px matches the capture", async ({ browser }) => {
    const { page, contexto } = await painel(browser, CAPTURA);
    try {
      await page.goto("/admin/agenda");
      await page.waitForLoadState("networkidle");

      // Faixa grafite à esquerda, do alto ao pé da janela, com 249 px como na captura.
      const menu = lateral(page);
      const faixa = await caixa(page, menu);
      expect(faixa).toMatchObject({ x: 0, y: 0, height: CAPTURA.height });
      expect(Math.round(faixa.width)).toBe(249);
      expect(await estilo(page, menu, "background-color")).toBe("rgb(29, 29, 28)");
      expect(await estilo(page, page.locator("main"), "background-color")).toBe(
        "rgb(243, 243, 242)",
      );

      // Topo: a logo oficial e "PAINEL" em Cinzel caixa alta, sem negrito.
      const logo = menu.getByRole("img", { name: "Plenitude Centro Auditivo" });
      await expect(logo).toHaveAttribute("src", /logo-plenitude\.png/);
      const painelTexto = menu.getByText("Painel", { exact: true });
      await expect(painelTexto).toBeVisible();
      expect(await estilo(page, painelTexto, "text-transform")).toBe("uppercase");
      expect(await estilo(page, painelTexto, "font-family")).toMatch(/cinzel/i);
      expect(Number(await estilo(page, painelTexto, "font-weight"))).toBeLessThan(600);
      const logoBox = await caixa(page, logo);
      const painelBox = await caixa(page, painelTexto);
      expect(painelBox.x).toBeGreaterThan(logoBox.x + logoBox.width);
      expect(
        Math.abs(painelBox.y + painelBox.height / 2 - (logoBox.y + logoBox.height / 2)),
      ).toBeLessThan(6);
      expect(logoBox.x).toBeGreaterThanOrEqual(24);
      expect(logoBox.y).toBeGreaterThanOrEqual(24);

      // Itens: Agenda, Vitrine e Leads, empilhados a cada 54 px a partir de 100 px; o atual
      // em ouro sobre o fundo marcado de 213 × 48 px, com 18 px de margem.
      const itens = navLateral(page).getByRole("link");
      await expect(itens).toHaveText(["Agenda", "Vitrine", "Leads"]);
      const caixas = await Promise.all([0, 1, 2].map((i) => caixa(page, itens.nth(i))));
      expect(caixas.map((b) => Math.round(b.y))).toEqual([100, 154, 208]);
      for (const b of caixas) {
        expect(Math.round(b.x)).toBe(18);
        expect(Math.round(b.width)).toBe(213);
        expect(Math.round(b.height)).toBe(48);
      }
      const atual = itens.nth(0);
      await expect(atual).toHaveAttribute("aria-current", "page");
      expect(await estilo(page, atual, "color")).toBe("rgb(214, 169, 76)");
      // Ouro a 14% sobre o grafite: (54, 48, 35) na captura.
      const fundo = rgb(await estilo(page, atual, "background-color"));
      [54, 48, 35].forEach((canal, k) =>
        expect(Math.abs(fundo[k]! - canal)).toBeLessThanOrEqual(2),
      );
      expect(await estilo(page, itens.nth(1), "background-color")).toBe("rgba(0, 0, 0, 0)");
      expect(await estilo(page, itens.nth(1), "color")).toBe("rgb(198, 198, 196)");
      // Cada item tem o seu ícone antes do nome.
      for (let i = 0; i < 3; i++) await expect(itens.nth(i).locator("svg")).toHaveCount(1);

      // Embaixo: a linha, a inicial num círculo, o nome e "Sair".
      const pessoa = menu.locator("[data-pessoa]");
      const pessoaBox = await caixa(page, pessoa);
      expect(pessoaBox.y + pessoaBox.height).toBeGreaterThan(CAPTURA.height - 30);
      expect(pessoaBox.y).toBeGreaterThan(CAPTURA.height - 140);
      expect(await estilo(page, pessoa, "border-top-width")).toBe("1px");
      const inicial = pessoa.locator("[data-inicial]");
      await expect(inicial).toHaveText("L");
      expect(await estilo(page, inicial, "border-radius")).not.toBe("0px");
      const sair = pessoa.getByRole("button", { name: "Sair" });
      const sairBox = await caixa(page, sair);
      const nomeBox = await caixa(page, pessoa.getByText("Luciana Moldura"));
      expect(sairBox.y).toBeGreaterThan(nomeBox.y);

      // A foto da captura: a própria janela de 1440 × 1182, sem redimensionar.
      await page.mouse.move(CAPTURA.width - 1, CAPTURA.height - 1);
      await page.screenshot({ path: FOTO });
    } finally {
      await contexto.close();
    }
  });

  test("each section marks its item", async ({ browser }) => {
    const { page, contexto } = await painel(browser, CAPTURA);
    try {
      for (const secao of SECOES) {
        await page.goto(secao.caminho);
        const itens = navLateral(page).getByRole("link");
        for (const outra of SECOES) {
          const item = navLateral(page).getByRole("link", { name: outra.nome });
          if (outra === secao) await expect(item).toHaveAttribute("aria-current", "page");
          else await expect(item).not.toHaveAttribute("aria-current");
        }
        await expect(itens).toHaveCount(3);
      }
      // Pelo clique no menu, a marca acompanha a página.
      await navLateral(page).getByRole("link", { name: "Agenda" }).click();
      await expect(page).toHaveURL(/\/admin\/agenda$/);
      await expect(navLateral(page).getByRole("link", { name: "Agenda" })).toHaveAttribute(
        "aria-current",
        "page",
      );
    } finally {
      await contexto.close();
    }
  });

  test("the menu shows the name of the person and sair", async ({ browser }) => {
    const { page, contexto } = await painel(browser, CAPTURA);
    try {
      const pessoa = lateral(page).locator("[data-pessoa]");
      await expect(pessoa.getByText("Luciana Moldura", { exact: true })).toBeVisible();
      await expect(pessoa.locator("[data-inicial]")).toHaveText("L");
      await expect(pessoa.getByRole("button", { name: "Sair" })).toBeVisible();
    } finally {
      await contexto.close();
    }
  });

  test("at 390 px the menu opens closes with escape and returns the focus", async ({ browser }) => {
    const { page, contexto } = await painel(browser, { width: 390, height: 844 });
    try {
      await expect(lateral(page)).toBeHidden();
      const botao = page.getByRole("button", { name: "Menu" });
      const menu = page.getByRole("dialog", { name: "Menu" });
      await expect(botao).toBeVisible();
      await expect(menu).toBeHidden();

      // Abre por cima da página.
      await botao.click();
      await expect(menu).toBeVisible();
      const titulo = await caixa(page, page.getByRole("heading", { level: 1 }));
      const menuBox = await caixa(page, menu);
      expect(menuBox.y).toBeLessThanOrEqual(titulo.y);
      expect(menuBox.width).toBe(390);
      await expect(menu.getByRole("link")).toHaveText(["Agenda", "Vitrine", "Leads"]);
      await expect(menu.getByRole("link", { name: "Agenda" })).toHaveAttribute(
        "aria-current",
        "page",
      );
      await expect(menu.getByText("Luciana Moldura")).toBeVisible();
      await expect(menu.getByRole("button", { name: "Sair" })).toBeVisible();

      // Esc fecha e o foco volta ao botão.
      await page.keyboard.press("Escape");
      await expect(menu).toBeHidden();
      await expect(botao).toBeFocused();

      // "Fechar" fecha.
      await botao.click();
      await expect(menu).toBeVisible();
      await page.getByRole("button", { name: "Fechar" }).click();
      await expect(menu).toBeHidden();
      await expect(page.getByRole("button", { name: "Menu" })).toBeFocused();

      // Escolher um item leva à página, fecha o menu e devolve o foco ao botão.
      await botao.click();
      await menu.getByRole("link", { name: "Leads" }).click();
      await expect(page).toHaveURL(/\/admin\/leads$/);
      await expect(menu).toBeHidden();
      await expect(page.getByRole("button", { name: "Menu" })).toBeFocused();
      await expect(page.getByRole("heading", { level: 1 })).toHaveText(/leads/i);
    } finally {
      await contexto.close();
    }
  });

  test("works by keyboard with the skip link and no axe violations", async ({ browser }) => {
    const { page, contexto } = await painel(browser, CAPTURA);
    try {
      await page.goto("/admin/agenda");
      // O primeiro Tab chega ao "Pular para o conteúdo", que aparece e leva ao conteúdo.
      await page.keyboard.press("Tab");
      const pular = page.getByRole("link", { name: "Pular para o conteúdo" });
      await expect(pular).toBeFocused();
      await expect(pular).toBeVisible();
      const pularBox = await caixa(page, pular);
      expect(pularBox.height).toBeGreaterThanOrEqual(44);
      await page.keyboard.press("Enter");
      await expect(page.locator("main#conteudo")).toBeFocused();

      // Só com o teclado: do topo, Tab até "Vitrine" e Enter.
      await page.goto("/admin/agenda");
      const vitrine = navLateral(page).getByRole("link", { name: "Vitrine" });
      for (
        let i = 0;
        i < 6 && !(await vitrine.evaluate((el) => el === document.activeElement));
        i++
      ) {
        await page.keyboard.press("Tab");
      }
      await expect(vitrine).toBeFocused();
      expect(await estilo(page, vitrine, "outline-style")).not.toBe("none");
      await page.keyboard.press("Enter");
      await expect(page).toHaveURL(/\/admin\/vitrine$/);
      // E até "Sair", que também se alcança pelo teclado.
      const sair = lateral(page).getByRole("button", { name: "Sair" });
      for (let i = 0; i < 8 && !(await sair.evaluate((el) => el === document.activeElement)); i++) {
        await page.keyboard.press("Tab");
      }
      await expect(sair).toBeFocused();

      const axe = () =>
        new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze();
      expect((await axe()).violations).toEqual([]);

      await page.setViewportSize({ width: 390, height: 844 });
      expect((await axe()).violations).toEqual([]);
      await page.getByRole("button", { name: "Menu" }).click();
      await expect(page.getByRole("dialog", { name: "Menu" })).toBeVisible();
      expect((await axe()).violations).toEqual([]);

      // Movimento reduzido: nada de transição no menu.
      await page.emulateMedia({ reducedMotion: "reduce" });
      const item = page.getByRole("dialog", { name: "Menu" }).getByRole("link", { name: "Leads" });
      expect(await estilo(page, item, "transition-duration")).toMatch(/^0s/);
    } finally {
      await contexto.close();
    }
  });

  test("has 44 px targets and 18 px text", async ({ browser }) => {
    const { page, contexto } = await painel(browser, CAPTURA);
    /** Alvos visíveis menores que 44 × 44 e textos visíveis menores que 18 px na moldura. */
    const medir = () =>
      page.evaluate(() => {
        const visivel = (el: Element) => {
          const r = el.getBoundingClientRect();
          const s = getComputedStyle(el);
          // Um elemento só para o leitor de tela (`sr-only`) mede 1 × 1 px.
          return r.width > 1 && r.height > 1 && s.visibility !== "hidden" && s.display !== "none";
        };
        const alvos = [...document.querySelectorAll("a[href], button")]
          .filter(visivel)
          .map((el) => ({ el, r: el.getBoundingClientRect() }))
          .filter(({ r }) => r.width < 44 || r.height < 44)
          .map(({ el, r }) => `${el.textContent?.trim()} ${r.width}x${r.height}`);
        const textos: string[] = [];
        const andar = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
        for (let n = andar.nextNode(); n; n = andar.nextNode()) {
          const pai = n.parentElement;
          if (!pai || !n.textContent?.trim() || !visivel(pai)) continue;
          if (pai.closest("script, style, next-route-announcer, [aria-hidden='true']")) continue;
          const px = parseFloat(getComputedStyle(pai).fontSize);
          if (px < 18) textos.push(`${n.textContent.trim()} ${px}px`);
        }
        return { alvos, textos };
      });
    try {
      for (const secao of SECOES) {
        await page.goto(secao.caminho);
        expect(await medir()).toEqual({ alvos: [], textos: [] });
      }
      await page.setViewportSize({ width: 390, height: 844 });
      expect(await medir()).toEqual({ alvos: [], textos: [] });
      await page.getByRole("button", { name: "Menu" }).click();
      await expect(page.getByRole("dialog", { name: "Menu" })).toBeVisible();
      expect(await medir()).toEqual({ alvos: [], textos: [] });
    } finally {
      await contexto.close();
    }
  });

  test("has no horizontal scroll from 320 to 1440 px", async ({ browser }) => {
    const { page, contexto } = await painel(browser, CAPTURA);
    const larguraExtra = () =>
      page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
    try {
      for (const width of [320, 360, 390, 768, 1023, 1024, 1280, 1440]) {
        await page.setViewportSize({ width, height: 800 });
        await page.goto("/admin/agenda");
        expect(await larguraExtra(), `${width} px`).toBeLessThanOrEqual(0);
        if (width < 1024) {
          await page.getByRole("button", { name: "Menu" }).click();
          await expect(page.getByRole("dialog", { name: "Menu" })).toBeVisible();
          expect(await larguraExtra(), `${width} px com o menu aberto`).toBeLessThanOrEqual(0);
        }
      }
    } finally {
      await contexto.close();
    }
  });

  test("each section has its h1", async ({ browser }) => {
    const { page, contexto } = await painel(browser, CAPTURA);
    try {
      for (const secao of SECOES) {
        await page.goto(secao.caminho);
        const h1 = page.getByRole("heading", { level: 1 });
        await expect(h1).toHaveCount(1);
        await expect(h1).toHaveText(secao.nome, { ignoreCase: true });
        await expect(page.locator("main#conteudo h1")).toHaveCount(1);
      }
    } finally {
      await contexto.close();
    }
  });
});

/** Um `next start` próprio, com a saída do servidor guardada para o teste ler. */
async function servidorComLog(porta: number) {
  const { spawn } = await import("node:child_process");
  const processo = spawn("node_modules/.bin/next", ["start", "--port", String(porta)], {
    env: { ...process.env, NODE_ENV: "production" },
    stdio: ["ignore", "pipe", "pipe"],
    detached: true,
  });
  const log = { texto: "" };
  processo.stdout.on("data", (d) => (log.texto += String(d)));
  processo.stderr.on("data", (d) => (log.texto += String(d)));
  const base = `http://localhost:${porta}`;
  await expect
    .poll(async () => (await fetch(`${base}/admin/login`).catch(() => null))?.status ?? 0, {
      timeout: 30_000,
    })
    .toBe(200);
  const parar = () => {
    if (processo.pid) process.kill(-processo.pid, "SIGTERM");
  };
  return { base, log, parar };
}

test("panel pages log no server error", async ({ browser }) => {
  test.setTimeout(90_000);
  const conta = await criarConta({ nome: "Luciana Log" });
  contas.push(conta);
  const servidor = await servidorComLog(3107);
  try {
    const contexto = await browser.newContext({ baseURL: servidor.base });
    const page = await contexto.newPage();
    await entrar(page, conta);
    for (const { caminho, nome } of SECOES) {
      await page.goto(caminho);
      await expect(page.getByRole("heading", { level: 1, name: nome })).toBeVisible();
    }
    await contexto.close();
    // Nenhum erro do servidor nas páginas do painel, como o `Date.now()` lido antes da
    // requisição.
    expect(servidor.log.texto).not.toMatch(/unstable value|Error:|⨯/);
  } finally {
    servidor.parar();
  }
});
