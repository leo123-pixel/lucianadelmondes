import { type APIRequestContext, expect, type Page, test } from "@playwright/test";
import {
  baseDoSmoke,
  falhaDoSmoke,
  juntarUrl,
  lerSitemap,
  primeiroModeloEArtigo,
} from "../src/lib/qualidade/sitemap";

/**
 * Smoke test de lançamento (QA-03). Roda contra `SMOKE_URL` quando definida (a produção logo
 * depois do deploy autorizado) e contra o endereço local dos e2e quando não. Só lê: abre
 * páginas e pede arquivos com `GET`; não envia formulário, não faz login e não agenda.
 */
const PAGINAS = ["/", "/aparelhos-auditivos", "/blog", "/agendar", "/contato", "/admin/login"];

function base(baseURL: string | undefined) {
  return baseDoSmoke(process.env, baseURL);
}

/** Abre a página, confere o 200 (com o nome e o status na falha) e o título de nível 1. */
async function abrirComTitulo(page: Page, endereco: string, caminho: string) {
  const resposta = await page.goto(juntarUrl(endereco, caminho));
  expect(falhaDoSmoke(caminho, resposta?.status())).toBeNull();
  await expect(page.getByRole("heading", { level: 1 }).first(), caminho).toBeVisible();
}

async function caminhosDoSitemap(request: APIRequestContext, endereco: string) {
  const resposta = await request.get(juntarUrl(endereco, "/sitemap.xml"));
  return lerSitemap({
    status: resposta.status(),
    xml: await resposta.text(),
    host: new URL(endereco).host,
  });
}

test.describe("lancamento", () => {
  test("home vitrine blog agendar contato and admin login answer 200 with a heading", async ({
    page,
    baseURL,
  }) => {
    const endereco = base(baseURL);
    for (const caminho of PAGINAS) await abrirComTitulo(page, endereco, caminho);
  });

  test("the first model and the first article of the sitemap answer 200 with a heading", async ({
    page,
    request,
    baseURL,
  }) => {
    const endereco = base(baseURL);
    const { modelo, artigo } = primeiroModeloEArtigo(await caminhosDoSitemap(request, endereco));
    await abrirComTitulo(page, endereco, modelo);
    await abrirComTitulo(page, endereco, artigo);
  });

  test("robots and sitemap answer 200", async ({ request, baseURL }) => {
    const endereco = base(baseURL);
    for (const caminho of ["/robots.txt", "/sitemap.xml"]) {
      const resposta = await request.get(juntarUrl(endereco, caminho));
      expect(falhaDoSmoke(caminho, resposta.status())).toBeNull();
    }
    const robots = await (await request.get(juntarUrl(endereco, "/robots.txt"))).text();
    expect(robots).toMatch(/User-Agent:/i);
    const sitemap = await (await request.get(juntarUrl(endereco, "/sitemap.xml"))).text();
    expect(sitemap).toContain("<urlset");
  });

  test("admin login carries noindex", async ({ page, baseURL }) => {
    const resposta = await page.goto(juntarUrl(base(baseURL), "/admin/login"));
    expect(falhaDoSmoke("/admin/login", resposta?.status())).toBeNull();
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
    expect(resposta?.headers()["x-robots-tag"]).toMatch(/noindex/);
  });

  test("sends only get requests", async ({ page, request, baseURL }) => {
    const endereco = base(baseURL);
    const pedidos: { metodo: string; url: string }[] = [];
    page.on("request", (r) => pedidos.push({ metodo: r.method(), url: r.url() }));
    const { modelo, artigo } = primeiroModeloEArtigo(await caminhosDoSitemap(request, endereco));
    for (const caminho of [...PAGINAS, modelo, artigo]) {
      await abrirComTitulo(page, endereco, caminho);
      await page.waitForLoadState("networkidle");
    }
    expect(pedidos.length).toBeGreaterThan(0);
    // Nenhum envio: nada de POST de formulário, de login ou de agendamento.
    expect(pedidos.filter((p) => p.metodo !== "GET")).toEqual([]);
    // Ficou nas páginas abertas: nenhum envio levou a uma página de confirmação.
    expect(new URL(page.url()).pathname).toBe(artigo);
  });
});
