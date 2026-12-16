import { expect, type Page, test } from "@playwright/test";
import {
  deleteTestPosts,
  env,
  insertTestPosts,
  linkPostModels,
  modelBySlug,
  type PostDeTeste,
  publishedPosts,
  serviceClient,
} from "./db";

/**
 * Página do artigo (BP-04 a BP-08). O artigo da captura é o "5 sinais" do seed. Os testes
 * que precisam de dados inserem artigos como pede o design (Risks): prefixo `e2e-`, a
 * categoria "Tecnologia em aparelhos auditivos" e datas de 2020 (janeiro, antes dos de
 * `blog-dados.spec.ts`); o arquivo roda em série e apaga tudo o que inseriu no fim.
 */
test.describe.configure({ mode: "serial" });

const SLUG = "5-sinais-de-que-voce-nao-esta-ouvindo-bem";
const PREFIXO = "e2e-artigo-";
const TECNOLOGIA = "tecnologia-em-aparelhos-auditivos";
const MODELO_ATIVO = "beltone-serene";
const MODELO_INATIVO = `${PREFIXO}modelo-inativo`;

const OCULTOS: PostDeTeste[] = [
  { slug: `${PREFIXO}rascunho`, title: "Rascunho de teste", status: "draft", published_at: null },
  {
    slug: `${PREFIXO}agendado`,
    title: "Agendado de teste",
    status: "scheduled",
    published_at: "2030-01-01T12:00:00Z",
  },
  {
    slug: `${PREFIXO}futuro`,
    title: "Futuro de teste",
    status: "published",
    published_at: "2030-01-01T12:00:00Z",
  },
].map((p) => ({ ...p, categoria: TECNOLOGIA }) as PostDeTeste);

/** Publicado, com título e descrição de SEO e ligado a um modelo ativo e a um inativo. */
const COM_MODELOS: PostDeTeste = {
  slug: `${PREFIXO}com-modelos`,
  title: "Artigo de teste com modelos",
  excerpt: "Resumo do artigo de teste com modelos.",
  categoria: TECNOLOGIA,
  status: "published",
  published_at: "2020-01-15T12:00:00Z",
  reading_minutes: 2,
  seo_title: "Título de SEO do teste",
  seo_description: "Descrição de SEO do artigo de teste.",
};

async function limpar() {
  await deleteTestPosts(PREFIXO);
  await serviceClient().from("hearing_aid_models").delete().eq("slug", MODELO_INATIVO);
}

const cartao = (page: Page) => page.locator("[data-cartao-artigo]");
const siteUrl = () => env("NEXT_PUBLIC_SITE_URL").replace(/\/$/, "");

/** O post do banco, como a página o lê. */
async function post(slug: string) {
  const { data, error } = await serviceClient()
    .from("posts")
    .select(
      "id, slug, title, excerpt, published_at, updated_at, reading_minutes, category:categories(id, name, slug)",
    )
    .eq("slug", slug)
    .single();
  if (error) throw error;
  return data as unknown as {
    id: string;
    slug: string;
    title: string;
    excerpt: string;
    published_at: string;
    updated_at: string;
    reading_minutes: number;
    category: { id: string; name: string; slug: string };
  };
}

test.describe("artigo", () => {
  test.beforeAll(async () => {
    await limpar();
    const db = serviceClient();
    const { error } = await db.from("hearing_aid_models").insert({
      name: "Modelo Inativo do Artigo",
      slug: MODELO_INATIVO,
      summary: "Só para o teste do artigo.",
      is_active: false,
      sort_order: 999,
    });
    if (error) throw error;
    const [, , , comModelos] = await insertTestPosts([...OCULTOS, COM_MODELOS]);
    const ativo = await modelBySlug(MODELO_ATIVO);
    const inativo = await modelBySlug(MODELO_INATIVO);
    await linkPostModels(comModelos!, [ativo.id, inativo.id]);
  });

  test.afterAll(async () => {
    await limpar();
  });

  test("artigo shows the header the text the call and the sources of the capture", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    const resposta = await page.goto(`/blog/${SLUG}`);
    expect(resposta?.status()).toBe(200);

    // Cabeçalho: trilha, título, resumo e autoria.
    const trilha = page.getByRole("navigation", { name: "Você está em" });
    await expect(trilha.getByRole("link")).toHaveText(["Blog", "Perda auditiva"]);
    await expect(trilha.getByRole("link", { name: "Blog" })).toHaveAttribute("href", "/blog");
    await expect(trilha.getByRole("link", { name: "Perda auditiva" })).toHaveAttribute(
      "href",
      "/blog?categoria=perda-auditiva",
    );
    // Alvos de toque de 44 px nos dois sentidos, inclusive o curto "Blog" (achado 3 do Verifier).
    for (const link of await trilha.getByRole("link").all()) {
      const caixa = (await link.boundingBox())!;
      expect(caixa.width, await link.innerText()).toBeGreaterThanOrEqual(44);
      expect(caixa.height, await link.innerText()).toBeGreaterThanOrEqual(44);
    }
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      "5 sinais de que você não está ouvindo bem",
    );
    await expect(page.locator("[data-artigo-resumo]")).toHaveText(
      "Quase ninguém percebe a própria perda auditiva. Ela é gradual e silenciosa, e quem nota primeiro costuma ser a família.",
    );
    const autoria = page.locator("[data-artigo-autoria]");
    await expect(autoria).toContainText("Luciana Delmondes · Fonoaudióloga");
    await expect(autoria).toContainText("28 de novembro de 2026 · 5 min de leitura");
    await expect(autoria).toContainText("[Foto Luciana Delmondes]");

    // O texto, no cartão: os 5 intertítulos e a figura com a legenda.
    const texto = cartao(page).locator("[data-corpo-artigo]");
    await expect(texto.locator("p").first()).toHaveText(
      "Pedir para repetir várias vezes ao dia não é falta de atenção. Costuma ser audição. Se você se reconhecer em dois ou mais destes sinais, vale investigar.",
    );
    await expect(texto.getByRole("heading", { level: 2 })).toHaveText([
      "1. Você pede para repetirem",
      "2. A TV está sempre mais alta",
      "3. Ambientes cheios cansam",
      "4. O zumbido aparece com frequência",
      "5. Você fala mais alto sem perceber",
    ]);
    const figura = texto.getByRole("img", {
      name: "Audiograma ilustrativo com queda nas frequências agudas",
    });
    await expect(figura).toBeVisible();
    expect(await figura.evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(0);
    await expect(texto.locator("figcaption")).toHaveText(
      "Fig. 01 · Audiograma ilustrativo · queda nas frequências agudas",
    );

    // Depois do texto, no mesmo cartão: a chamada e as fontes.
    const chamada = cartao(page).locator("[data-chamada-artigo]");
    await expect(chamada.getByRole("heading", { level: 2 })).toHaveText(
      "Antes de tratar, entender.",
    );
    await expect(chamada).toContainText("Agende uma avaliação e saia sabendo o que acontece.");
    await expect(chamada.getByRole("link", { name: /Agendar avaliação/ })).toHaveAttribute(
      "href",
      "/agendar?tipo=avaliacao-auditiva",
    );
    const fontes = cartao(page).locator("[data-fontes-artigo]");
    await expect(fontes.getByRole("heading", { level: 2 })).toHaveText("Fontes");
    await expect(fontes.getByRole("listitem")).toHaveText([
      "[Referências científicas citadas no artigo, conforme o Código de Ética da Fonoaudiologia]",
    ]);
    // Sem modelo ligado, sem o bloco de aparelhos.
    await expect(page.locator("[data-aparelhos-citados]")).toHaveCount(0);

    // A ordem da captura: texto, chamada, fontes; os botões à esquerda do cartão.
    const y = async (sel: string) => (await page.locator(sel).boundingBox())!.y;
    expect(await y("[data-corpo-artigo]")).toBeLessThan(await y("[data-chamada-artigo]"));
    expect(await y("[data-chamada-artigo]")).toBeLessThan(await y("[data-fontes-artigo]"));
    const botoes = (await page.locator("[data-compartilhar]").boundingBox())!;
    const caixa = (await cartao(page).boundingBox())!;
    expect(botoes.x + botoes.width).toBeLessThan(caixa.x);
    // O cartão sobe sobre o fim do cabeçalho escuro.
    const cabecalho = (await page.locator("main header").boundingBox())!;
    expect(caixa.y).toBeLessThan(cabecalho.y + cabecalho.height);
  });

  test("artigo answers 404 for a draft a scheduled a future and an unknown slug", async ({
    page,
  }) => {
    // Slugs com ponto também: nenhum arquivo é servido em /blog (achado 1 do Verifier).
    const comPonto = [`${PREFIXO}x.y`, "robots.txt", `${COM_MODELOS.slug}.html`];
    for (const slug of [...OCULTOS.map((p) => p.slug), `${PREFIXO}nao-existe`, ...comPonto]) {
      const resposta = await page.goto(`/blog/${slug}`);
      expect(resposta?.status(), slug).toBe(404);
      await expect(page.getByRole("heading", { level: 1 }), slug).toHaveText(
        "Página não encontrada",
      );
      for (const p of OCULTOS) await expect(page.getByText(p.title), slug).toHaveCount(0);
    }
    const publicado = await page.goto(`/blog/${COM_MODELOS.slug}`);
    expect(publicado?.status()).toBe(200);
  });

  test("artigo has the title description and canonical of the post", async ({ page }) => {
    const seed = await post(SLUG);
    await page.goto(`/blog/${SLUG}`);
    await expect(page).toHaveTitle(`${seed.title} | Plenitude Centro Auditivo`);
    await expect(page.locator('meta[name="description"]')).toHaveAttribute("content", seed.excerpt);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
      "href",
      `${siteUrl()}/blog/${SLUG}`,
    );
    // Com `seo_title` e `seo_description`, a página usa os dois.
    await page.goto(`/blog/${COM_MODELOS.slug}`);
    await expect(page).toHaveTitle(COM_MODELOS.seo_title!);
    await expect(page.locator('meta[name="description"]')).toHaveAttribute(
      "content",
      COM_MODELOS.seo_description!,
    );
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
      "href",
      `${siteUrl()}/blog/${COM_MODELOS.slug}`,
    );
  });

  test("artigo has one blogposting json-ld", async ({ page }) => {
    const seed = await post(SLUG);
    await page.goto(`/blog/${SLUG}`);
    const scripts = page.locator('script[type="application/ld+json"]');
    await expect(scripts).toHaveCount(1);
    const ld = JSON.parse((await scripts.textContent()) ?? "") as Record<string, unknown>;
    expect(ld).toMatchObject({
      "@context": "https://schema.org",
      "@type": "BlogPosting",
      headline: seed.title,
      description: seed.excerpt,
      author: { "@type": "Person", name: "Luciana Delmondes", jobTitle: "Fonoaudióloga" },
      publisher: { "@type": "Organization", name: "Plenitude Centro Auditivo" },
      mainEntityOfPage: `${siteUrl()}/blog/${SLUG}`,
      articleSection: "Perda auditiva",
      inLanguage: "pt-BR",
    });
    expect(Date.parse(ld.datePublished as string)).toBe(Date.parse(seed.published_at));
    expect(Date.parse(ld.dateModified as string)).toBe(Date.parse(seed.updated_at));
    // Sem capa, sem `image`.
    expect(ld).not.toHaveProperty("image");
  });

  test("artigo continue lendo shows other posts with the same category first", async ({ page }) => {
    const todos = await publishedPosts({ limit: 100 });
    /** Os outros da mesma categoria, do mais novo; depois os mais novos; até 3. */
    const esperados = (slug: string) => {
      const atual = todos.find((p) => p.slug === slug)!;
      const outros = todos.filter((p) => p.slug !== slug);
      const mesma = outros.filter((p) => p.category?.slug === atual.category?.slug);
      return [...mesma, ...outros.filter((p) => !mesma.includes(p))].slice(0, 3);
    };
    // "5 sinais" tem 2 outros de "Perda auditiva"; o de "Prevenção e proteção", nenhum.
    for (const slug of [SLUG, "tampao-sob-medida-quando-faz-diferenca"]) {
      await page.goto(`/blog/${slug}`);
      const secao = page.locator("[data-continue-lendo]");
      await expect(secao.getByRole("heading", { level: 2 }), slug).toHaveText("Continue lendo");
      const lista = esperados(slug);
      const links = secao.locator("[data-relacionado]");
      await expect(links.getByRole("heading", { level: 3 }), slug).toHaveText(
        lista.map((p) => p.title),
      );
      await expect(links.locator("[data-relacionado-categoria]"), slug).toHaveText(
        lista.map((p) => p.category!.name),
      );
      for (const [i, p] of lista.entries()) {
        await expect(links.nth(i), slug).toHaveAttribute("href", `/blog/${p.slug}`);
      }
    }
    expect(
      esperados(SLUG)
        .slice(0, 2)
        .map((p) => p.category?.slug),
    ).toEqual(["perda-auditiva", "perda-auditiva"]);
  });

  test("artigo lists only the active models cited with links to their pages", async ({ page }) => {
    const ativo = await modelBySlug(MODELO_ATIVO);
    await page.goto(`/blog/${COM_MODELOS.slug}`);
    const bloco = page.locator("[data-aparelhos-citados]");
    await expect(bloco.getByRole("heading", { level: 2 })).toHaveText(
      "Aparelhos citados neste artigo",
    );
    await expect(bloco.getByRole("link")).toHaveCount(1);
    await expect(bloco.getByRole("link")).toHaveAccessibleName(ativo.name);
    await expect(bloco.getByRole("link")).toHaveAttribute(
      "href",
      `/aparelhos-auditivos/${MODELO_ATIVO}`,
    );
    await expect(page.getByText("Modelo Inativo do Artigo")).toHaveCount(0);
    await expect(page.locator(`a[href="/aparelhos-auditivos/${MODELO_INATIVO}"]`)).toHaveCount(0);
    // Entre o texto e as fontes (Q49): sem fontes, o bloco é o último do cartão.
    const y = async (sel: string) => (await page.locator(sel).boundingBox())!.y;
    expect(await y("[data-corpo-artigo]")).toBeLessThan(await y("[data-aparelhos-citados]"));
    await bloco.getByRole("link").click();
    await expect(page).toHaveURL(`/aparelhos-auditivos/${MODELO_ATIVO}`);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(ativo.name);
  });

  test("artigo shares on whatsapp and copies the link", async ({ page, context }) => {
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    await page.goto(`/blog/${SLUG}`);
    const url = `${siteUrl()}/blog/${SLUG}`;
    const whatsapp = page.getByRole("link", { name: "Compartilhar no WhatsApp" });
    const href = new URL((await whatsapp.getAttribute("href")) ?? "");
    expect(href.origin + href.pathname).toBe("https://wa.me/");
    expect(href.searchParams.get("text")).toBe(`5 sinais de que você não está ouvindo bem ${url}`);
    await expect(whatsapp).toHaveAttribute("target", "_blank");
    // O clique abre o WhatsApp numa aba nova; a resposta do wa.me é simulada.
    await context.route("https://wa.me/**", (rota) =>
      rota.fulfill({ contentType: "text/html", body: "<title>WhatsApp</title>" }),
    );
    const [aba] = await Promise.all([context.waitForEvent("page"), whatsapp.click()]);
    await aba.waitForURL(/^https:\/\/wa\.me\//);
    expect(new URL(aba.url()).searchParams.get("text")).toBe(
      `5 sinais de que você não está ouvindo bem ${url}`,
    );
    await aba.close();

    await page.getByRole("button", { name: "Copiar link" }).click();
    await expect(page.getByRole("status").filter({ hasText: "Link copiado" })).toBeVisible();
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(url);
  });

  test("artigo marks blog as the current page in the menu", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    for (const slug of [SLUG, COM_MODELOS.slug]) {
      await page.goto(`/blog/${slug}`);
      const menu = page.getByRole("navigation", { name: "Principal" });
      await expect(menu.locator('[aria-current="page"]'), slug).toHaveText("Blog");
      await expect(menu.getByRole("link", { name: "Blog" }), slug).toHaveAttribute(
        "aria-current",
        "page",
      );
    }
  });
});
