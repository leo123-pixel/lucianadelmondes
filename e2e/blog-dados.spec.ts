import { expect, type Page, test } from "@playwright/test";
import { deleteTestPosts, insertTestPosts, type PostDeTeste, publishedPosts } from "./db";

/**
 * Paginação e busca de `/blog` com artigos de teste (BP-01, BP-02, BP-03). Como pede o
 * design (Risks): prefixo `e2e-`, a categoria "Tecnologia em aparelhos auditivos", que o
 * seed não usa, e datas de 2020, depois dos 7 artigos do seed. O arquivo roda em série e
 * apaga tudo o que inseriu no fim.
 */
test.describe.configure({ mode: "serial" });

const PREFIXO = "e2e-blog-dados-";
const TECNOLOGIA = "tecnologia-em-aparelhos-auditivos";

/** 8 publicados antigos, do mais novo ao mais antigo; todos citam "telecoil". */
const PUBLICADOS: PostDeTeste[] = [
  ["otoscopio", "Otoscópio: o que o exame mostra", "<p>O otoscópio e o telecoil.</p>"],
  ["coclea", "Cóclea e equilíbrio", "<p>A cóclea e o telecoil.</p>"],
  ["zumbido", "Bobina e ruído", "<p>Telecoil e zumbido.</p>"],
  ["quiromancia", "Quiromancia não mede audição", "<p>A quiromancia e o telecoil.</p>"],
  ["bobina", "Bobina magnética em teatros", "<p>O telecoil em teatros.</p>"],
  ["igrejas", "Laço indutivo em igrejas", "<p>O telecoil em igrejas.</p>"],
  ["telefone", "Telefone e aparelho", "<p>O telecoil no telefone.</p>"],
  ["aeroportos", "Laço indutivo em aeroportos", "<p>O telecoil em aeroportos.</p>"],
].map(([slug, title, content_html], i) => ({
  slug: `${PREFIXO}${slug}`,
  title: title!,
  excerpt: "Resumo do artigo de teste.",
  content_html,
  categoria: TECNOLOGIA,
  status: "published",
  published_at: `2020-12-${String(8 - i).padStart(2, "0")}T12:00:00Z`,
  reading_minutes: 3,
}));

/** Rascunho, agendado e publicado com data futura: nunca aparecem. */
const OCULTOS: PostDeTeste[] = [
  {
    slug: `${PREFIXO}rascunho`,
    title: "Rascunho sobre quiromancia",
    content_html: "<p>Quiromancia e telecoil.</p>",
    categoria: TECNOLOGIA,
    status: "draft",
    published_at: null,
  },
  {
    slug: `${PREFIXO}agendado`,
    title: "Agendado sobre quiromancia",
    content_html: "<p>Quiromancia e telecoil.</p>",
    categoria: TECNOLOGIA,
    status: "scheduled",
    published_at: "2030-01-01T12:00:00Z",
  },
  {
    slug: `${PREFIXO}futuro`,
    title: "Futuro sobre quiromancia",
    content_html: "<p>Quiromancia e telecoil.</p>",
    categoria: TECNOLOGIA,
    status: "published",
    published_at: "2030-01-01T12:00:00Z",
  },
];

const titulo = (slug: string) => PUBLICADOS.find((p) => p.slug === `${PREFIXO}${slug}`)!.title;

const chips = (page: Page) => page.getByRole("navigation", { name: "Filtrar artigos" });
const paginas = (page: Page) => page.getByRole("navigation", { name: "Páginas" });
const cartoes = (page: Page) => page.locator("[data-grade-blog] [data-post]");
const titulos = (page: Page) => cartoes(page).getByRole("heading", { level: 2 });
const destaque = (page: Page) => page.locator("[data-destaque-artigo]");
const busca = (page: Page) => page.getByRole("searchbox", { name: "Buscar artigos" });

async function buscar(page: Page, q: string) {
  await busca(page).fill(q);
  await busca(page).press("Enter");
  await page.waitForURL((url) => url.searchParams.get("q") === q);
}

test.describe("blog dados", () => {
  test.beforeAll(async () => {
    await deleteTestPosts(PREFIXO);
    await insertTestPosts([...PUBLICADOS, ...OCULTOS]);
  });

  test.afterAll(async () => {
    await deleteTestPosts(PREFIXO);
  });

  test("blog dados page 2 shows the next six posts without the destaque", async ({ page }) => {
    // O destaque e os 6 da página 1 vêm antes; a página 2 tem os 6 seguintes.
    const seguintes = await publishedPosts({ offset: 7, limit: 6 });
    expect(seguintes.map((p) => p.slug)).toEqual(PUBLICADOS.slice(0, 6).map((p) => p.slug));
    const resposta = await page.goto("/blog?pagina=2");
    expect(resposta?.status()).toBe(200);
    await expect(destaque(page)).toHaveCount(0);
    await expect(titulos(page)).toHaveText(seguintes.map((p) => p.title));
    for (const [i, post] of seguintes.entries()) {
      await expect(cartoes(page).nth(i)).toHaveAttribute("href", `/blog/${post.slug}`);
    }
    const [novo] = await publishedPosts({ limit: 1 });
    await expect(page.getByText(novo!.title)).toHaveCount(0);
    await expect(paginas(page).locator('[aria-current="page"]')).toHaveText("2");
  });

  test("blog dados page links keep the category and the search", async ({ page }) => {
    await page.goto(`/blog?categoria=${TECNOLOGIA}&q=telecoil`);
    const links = paginas(page).getByRole("link");
    await expect(links).toHaveText(["1", "2"]);
    for (const [i, link] of (await links.all()).entries()) {
      const href = new URL((await link.getAttribute("href")) ?? "", "http://x");
      expect(href.pathname).toBe("/blog");
      expect(href.searchParams.get("categoria")).toBe(TECNOLOGIA);
      expect(href.searchParams.get("q")).toBe("telecoil");
      expect(href.searchParams.get("pagina")).toBe(String(i + 1));
    }
    await expect(paginas(page).locator('[aria-current="page"]')).toHaveText("1");
    await expect(titulos(page)).toHaveCount(6);
    await links.nth(1).click();
    await page.waitForURL((url) => url.searchParams.get("pagina") === "2");
    expect(new URL(page.url()).searchParams.get("categoria")).toBe(TECNOLOGIA);
    expect(new URL(page.url()).searchParams.get("q")).toBe("telecoil");
    await expect(paginas(page).locator('[aria-current="page"]')).toHaveText("2");
    await expect(titulos(page)).toHaveCount(2);
    await expect(busca(page)).toHaveValue("telecoil");
    await expect(chips(page).locator('[aria-current="page"]')).toHaveText(
      "Tecnologia em aparelhos auditivos",
    );
  });

  test("blog dados a page beyond the last answers 404", async ({ page }) => {
    for (const caminho of ["/blog?pagina=999", `/blog?categoria=${TECNOLOGIA}&pagina=3`]) {
      const resposta = await page.goto(caminho);
      expect(resposta?.status(), caminho).toBe(404);
      await expect(page.getByRole("heading", { level: 1 }), caminho).toHaveText(
        "Página não encontrada",
      );
    }
    // A última página existe.
    const ultima = await page.goto(`/blog?categoria=${TECNOLOGIA}&pagina=2`);
    expect(ultima?.status()).toBe(200);
  });

  test("blog dados search shows only the posts with the words searched", async ({ page }) => {
    await page.goto("/blog");
    await buscar(page, "telecoil");
    // Só os 8 publicados que citam a palavra: 6 aqui e 2 na página 2, sem destaque.
    await expect(destaque(page)).toHaveCount(0);
    const primeira = await titulos(page).allTextContents();
    await paginas(page).getByRole("link", { name: "2" }).click();
    await page.waitForURL((url) => url.searchParams.get("pagina") === "2");
    const segunda = await titulos(page).allTextContents();
    expect([...primeira, ...segunda].sort()).toEqual(PUBLICADOS.map((p) => p.title).sort());
    // Duas palavras: só o artigo que tem as duas.
    await buscar(page, "telecoil cóclea");
    await expect(titulos(page)).toHaveText([titulo("coclea")]);
  });

  test("blog dados search ignores accents and case", async ({ page }) => {
    await page.goto("/blog");
    await buscar(page, "COCLEA");
    await expect(titulos(page)).toHaveText([titulo("coclea")]);
    // Os exemplos do spec, nos artigos do seed.
    await buscar(page, "audicao");
    await expect(titulos(page)).toContainText(["5 sinais de que você não está ouvindo bem"]);
    await buscar(page, "ZUMBIDO");
    await expect(titulos(page)).toContainText(["Zumbido no ouvido: quando investigar"]);
  });

  test("blog dados search finds another inflection", async ({ page }) => {
    await page.goto("/blog");
    await buscar(page, "otoscópios");
    await expect(titulos(page)).toHaveText([titulo("otoscopio")]);
    await buscar(page, "zumbidos");
    await expect(titulos(page)).toContainText(["Zumbido no ouvido: quando investigar"]);
  });

  test("blog dados search stays inside the chosen category", async ({ page }) => {
    // Sem categoria, a busca acha o artigo do seed e o de teste.
    await page.goto("/blog?q=zumbido");
    await expect(titulos(page)).toContainText([
      "Zumbido no ouvido: quando investigar",
      titulo("zumbido"),
    ]);
    await chips(page).getByRole("link", { name: "Tecnologia em aparelhos auditivos" }).click();
    await page.waitForURL((url) => url.searchParams.get("categoria") === TECNOLOGIA);
    expect(new URL(page.url()).searchParams.get("q")).toBe("zumbido");
    await expect(titulos(page)).toHaveText([titulo("zumbido")]);
    await expect(cartoes(page).locator("[data-post-meta]")).toHaveText([
      "Tecnologia em aparelhos auditivos · 3 min",
    ]);
  });

  test("blog dados never shows a draft a scheduled or a future post in the list or the search", async ({
    page,
  }) => {
    const ocultos = OCULTOS.map((p) => p.title);
    // Na lista: todas as páginas, com e sem a categoria.
    for (const base of ["/blog", `/blog?categoria=${TECNOLOGIA}`]) {
      for (let n = 1; ; n++) {
        const resposta = await page.goto(`${base}${base.includes("?") ? "&" : "?"}pagina=${n}`);
        if (resposta?.status() === 404) break;
        const vistos = [
          ...(await destaque(page).getByRole("heading").allTextContents()),
          ...(await titulos(page).allTextContents()),
        ];
        expect(vistos.length, `${base} ${n}`).toBeGreaterThan(0);
        for (const t of ocultos) expect(vistos, `${base} ${n}`).not.toContain(t);
      }
    }
    // Na busca: só o publicado com a palavra.
    await page.goto("/blog");
    await buscar(page, "quiromancia");
    await expect(titulos(page)).toHaveText([titulo("quiromancia")]);
    for (const t of ocultos) await expect(page.getByText(t)).toHaveCount(0);
    await page.goto(`/blog?categoria=${TECNOLOGIA}&q=quiromancia`);
    await expect(titulos(page)).toHaveText([titulo("quiromancia")]);
  });

  test.describe("without javascript", () => {
    test.use({ javaScriptEnabled: false });

    test("blog chips pages and search work without javascript", async ({ page }) => {
      await page.goto("/blog");
      // Chip: um link comum.
      await chips(page).getByRole("link", { name: "Tecnologia em aparelhos auditivos" }).click();
      await page.waitForURL((url) => url.searchParams.get("categoria") === TECNOLOGIA);
      await expect(chips(page).locator('[aria-current="page"]')).toHaveText(
        "Tecnologia em aparelhos auditivos",
      );
      // Busca: o formulário GET mantém a categoria.
      await buscar(page, "telecoil");
      expect(new URL(page.url()).searchParams.get("categoria")).toBe(TECNOLOGIA);
      await expect(titulos(page)).toHaveCount(6);
      // Páginas: links comuns com a categoria e a busca.
      await paginas(page).getByRole("link", { name: "2" }).click();
      await page.waitForURL((url) => url.searchParams.get("pagina") === "2");
      expect(new URL(page.url()).searchParams.get("q")).toBe("telecoil");
      await expect(paginas(page).locator('[aria-current="page"]')).toHaveText("2");
      await expect(titulos(page)).toHaveCount(2);
      // "Todos" volta a todas as categorias, com a busca.
      await chips(page).getByRole("link", { name: "Todos" }).click();
      await page.waitForURL((url) => !url.searchParams.has("categoria"));
      await expect(chips(page).locator('[aria-current="page"]')).toHaveText("Todos");
      await expect(titulos(page)).toHaveCount(6);
    });
  });
});
