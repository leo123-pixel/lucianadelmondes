import { expect, type Page, test } from "@playwright/test";
import { createClient } from "@supabase/supabase-js";
import type { Database } from "../src/lib/supabase/types";
import { env, serviceClient } from "./db";

/**
 * `/blog` com os artigos do seed (BP-02, BP-03, BP-08). O esperado vem do banco local: os
 * publicados com a hora chegada, do mais novo ao mais antigo. Este arquivo não conta páginas
 * nem o total de artigos: `blog-dados.spec.ts` insere artigos antigos em paralelo.
 */
type Post = {
  slug: string;
  title: string;
  excerpt: string | null;
  cover_title: string | null;
  reading_minutes: number | null;
  category: { name: string; slug: string } | null;
};

async function maisNovos(limite: number): Promise<Post[]> {
  const { data, error } = await serviceClient()
    .from("posts")
    .select("slug, title, excerpt, cover_title, reading_minutes, category:categories(name, slug)")
    .eq("status", "published")
    .lte("published_at", new Date().toISOString())
    .order("published_at", { ascending: false })
    .limit(limite);
  if (error) throw error;
  return data as unknown as Post[];
}

async function categorias() {
  const { data, error } = await serviceClient()
    .from("categories")
    .select("name, slug")
    .order("sort_order");
  if (error) throw error;
  return data;
}

/** O que a função de listagem do banco devolve ao visitante para uma categoria e uma busca. */
async function listagem(categoria: string, q: string) {
  const anon = createClient<Database>(
    env("NEXT_PUBLIC_SUPABASE_URL"),
    env("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY"),
    { auth: { persistSession: false, autoRefreshToken: false } },
  );
  const { data, error } = await anon.rpc("list_published_posts", {
    p_category: categoria,
    p_query: q,
    p_offset: 0,
    p_limit: 24,
  });
  if (error) throw error;
  return data;
}

const chips = (page: Page) => page.getByRole("navigation", { name: "Filtrar artigos" });
const cartoes = (page: Page) => page.locator("[data-grade-blog] [data-post]");
const destaque = (page: Page) => page.locator("[data-destaque-artigo]");
const busca = (page: Page) => page.getByRole("searchbox", { name: "Buscar artigos" });

test.describe("blog", () => {
  test("blog shows the title the text and the search of the capture", async ({ page }) => {
    const resposta = await page.goto("/blog");
    expect(resposta?.status()).toBe(200);
    await expect(page).toHaveTitle("Blog | Plenitude Centro Auditivo");
    const main = page.getByRole("main");
    await expect(main.getByText("Blog", { exact: true }).first()).toBeVisible();
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Para entender a sua audição");
    await expect(
      main.getByText("Artigos curtos, com fontes, para você e para a sua família."),
    ).toBeVisible();
    await expect(busca(page)).toHaveAttribute(
      "placeholder",
      "Buscar: zumbido, aparelho, audiograma",
    );
    // Os chips da captura: "Todos" e as 6 categorias em `sort_order` (AD-014).
    const esperadas = await categorias();
    await expect(chips(page).getByRole("link")).toHaveText([
      "Todos",
      ...esperadas.map((c) => c.name),
    ]);
    await expect(chips(page).locator('[aria-current="page"]')).toHaveText("Todos");

    // O destaque e a grade de 6 cartões, do mais novo ao mais antigo, sem repetir.
    const novos = await maisNovos(7);
    expect(novos).toHaveLength(7);
    await expect(destaque(page)).toHaveCount(1);
    await expect(cartoes(page)).toHaveCount(6);
    for (const [i, post] of novos.slice(1).entries()) {
      const cartao = cartoes(page).nth(i);
      await expect(cartao).toHaveAttribute("href", `/blog/${post.slug}`);
      await expect(cartao.getByRole("heading", { level: 2 })).toHaveText(post.title);
      await expect(cartao.locator("[data-capa]")).toHaveText(post.cover_title ?? post.title);
      await expect(cartao.locator("[data-post-meta]")).toHaveText(
        `${post.category?.name} · ${post.reading_minutes} min`,
      );
      if (post.excerpt) await expect(cartao.locator("[data-post-resumo]")).toHaveText(post.excerpt);
    }
    await expect(cartoes(page).locator('[href$="/blog/' + novos[0]!.slug + '"]')).toHaveCount(0);
  });

  test("blog shows the newest post as destaque with ler artigo", async ({ page }) => {
    const [novo] = await maisNovos(1);
    await page.goto("/blog");
    const card = destaque(page);
    await expect(card.getByText("Destaque", { exact: true })).toBeVisible();
    await expect(card.getByRole("heading", { level: 2 })).toHaveText(novo!.title);
    await expect(card.locator("[data-post-meta]")).toHaveText(
      `${novo!.category?.name} · ${novo!.reading_minutes} min de leitura`,
    );
    await expect(card.locator("[data-post-resumo]")).toHaveText(novo!.excerpt ?? "");
    const ler = card.getByRole("link", { name: /Ler artigo/ });
    await expect(ler).toHaveAttribute("href", `/blog/${novo!.slug}`);
  });

  test("blog a category chip shows only its posts marks itself and keeps the search", async ({
    page,
  }) => {
    const esperados = await listagem("perda-auditiva", "audiograma");
    expect(esperados.length).toBeGreaterThan(0);
    await page.goto("/blog?q=audiograma");
    await chips(page).getByRole("link", { name: "Perda auditiva" }).click();
    await expect(page).toHaveURL("/blog?categoria=perda-auditiva&q=audiograma");
    await expect(chips(page).locator('[aria-current="page"]')).toHaveText("Perda auditiva");
    await expect(busca(page)).toHaveValue("audiograma");
    // Com categoria, não há destaque: só os artigos dela que a busca acha, na ordem do banco.
    await expect(destaque(page)).toHaveCount(0);
    await expect(cartoes(page).getByRole("heading", { level: 2 })).toHaveText(
      esperados.map((p) => p.title),
    );
    for (const meta of await cartoes(page).locator("[data-post-meta]").all()) {
      await expect(meta).toHaveText(/^Perda auditiva · /);
    }
  });

  test("blog todos shows the posts of every category", async ({ page }) => {
    const novos = await maisNovos(7);
    await page.goto("/blog?categoria=zumbido");
    await expect(cartoes(page).getByRole("heading", { level: 2 })).toHaveText(
      (await listagem("zumbido", "")).map((p) => p.title),
    );
    await chips(page).getByRole("link", { name: "Todos" }).click();
    await expect(page).toHaveURL("/blog");
    await expect(chips(page).locator('[aria-current="page"]')).toHaveText("Todos");
    const titulos = [
      ...(await destaque(page).getByRole("heading", { level: 2 }).allTextContents()),
      ...(await cartoes(page).getByRole("heading", { level: 2 }).allTextContents()),
    ];
    expect(titulos).toEqual(novos.map((p) => p.title));
    // Os 7 mais novos do seed são de 5 categorias diferentes.
    const nomes = new Set(novos.map((p) => p.category?.name));
    expect(nomes.size).toBeGreaterThan(1);
    const metas = [
      ...(await destaque(page).locator("[data-post-meta]").allTextContents()),
      ...(await cartoes(page).locator("[data-post-meta]").allTextContents()),
    ];
    expect(new Set(metas.map((m) => m.split(" · ")[0]))).toEqual(nomes);
  });

  test("blog a search with no match shows nenhum artigo encontrado", async ({ page }) => {
    await page.goto("/blog");
    await busca(page).fill("xilofonequenaoexiste");
    await busca(page).press("Enter");
    await expect(page).toHaveURL("/blog?q=xilofonequenaoexiste");
    const estado = page.locator('[data-estado="sem-resultado"]');
    await expect(estado.getByText("Nenhum artigo encontrado.")).toBeVisible();
    await expect(estado.getByRole("link", { name: /Ver todos os artigos/ })).toHaveAttribute(
      "href",
      "/blog",
    );
    await expect(cartoes(page)).toHaveCount(0);
    await expect(destaque(page)).toHaveCount(0);
  });

  test("blog marks blog as the current page in the menu", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    for (const caminho of ["/blog", "/blog?categoria=zumbido", "/blog?q=zumbido"]) {
      await page.goto(caminho);
      const menu = page.getByRole("navigation", { name: "Principal" });
      await expect(menu.locator('[aria-current="page"]'), caminho).toHaveText("Blog");
      await expect(menu.getByRole("link", { name: "Blog" }), caminho).toHaveAttribute(
        "aria-current",
        "page",
      );
    }
  });
});
