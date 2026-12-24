import { expect, type Page, test } from "@playwright/test";
import { env, serviceClient } from "./db";

/**
 * O head de cada página pública (SE-01, SE-02). O servidor do e2e roda com
 * `VERCEL_ENV=production`, então as páginas públicas se indexam e as internas não.
 */

/** Páginas públicas da spec (SE-02, AC 1), os 8 modelos do seed e um artigo do seed. */
const PUBLICAS = [
  "/",
  "/a-clinica",
  "/servicos",
  "/servicos/avaliacao-auditiva",
  "/servicos/adaptacao-de-aparelho-auditivo",
  "/servicos/manutencao-e-acompanhamento",
  "/servicos/tampoes-personalizados",
  "/aparelhos-auditivos",
  "/aparelhos-auditivos/apps-e-acessorios",
  "/duvidas",
  "/contato",
  "/privacidade",
  "/blog",
  "/agendar",
  ...[
    "beltone-envision",
    "beltone-commence",
    "beltone-serene",
    "beltone-achieve",
    "beltone-amaze",
    "beltone-rely",
    "beltone-boost-ultra",
    "beltone-boost-max-s",
  ].map((slug) => `/aparelhos-auditivos/${slug}`),
  "/blog/5-sinais-de-que-voce-nao-esta-ouvindo-bem",
];

/** Endereços com `?…`: o canônico é o da página sem a busca. */
const COM_BUSCA = ["/blog?q=zumbido", "/blog?categoria=perda-auditiva", "/agendar?tipo=retorno"];

/** As páginas que não tinham metadados, com o título e a descrição da tabela da spec. */
const TABELA: Record<string, [string, string]> = {
  "/": [
    "Clínica de audiologia em Campo Grande | Plenitude Centro Auditivo",
    "Avaliação auditiva, adaptação de aparelhos auditivos Beltone e acompanhamento com a fonoaudióloga Luciana Delmondes, no Jardim dos Estados, em Campo Grande (MS).",
  ],
  "/a-clinica": [
    "A clínica | Plenitude Centro Auditivo",
    "Conheça a Plenitude Centro Auditivo e a fonoaudióloga Luciana Delmondes, fundadora da clínica, em Campo Grande (MS). Representante oficial Beltone.",
  ],
  "/servicos": [
    "Serviços | Plenitude Centro Auditivo",
    "Avaliação auditiva, adaptação de aparelho auditivo, manutenção e acompanhamento e tampões personalizados em Campo Grande (MS).",
  ],
  "/servicos/avaliacao-auditiva": [
    "Avaliação auditiva em Campo Grande | Plenitude Centro Auditivo",
    "Audiometria tonal, logoaudiometria e imitanciometria com a fonoaudióloga Luciana Delmondes, no Jardim dos Estados, em Campo Grande (MS).",
  ],
  "/servicos/adaptacao-de-aparelho-auditivo": [
    "Adaptação de aparelho auditivo | Plenitude Centro Auditivo",
    "Seleção a partir da avaliação, teste na clínica e adaptação de aparelhos auditivos Beltone, com retornos de acompanhamento em Campo Grande (MS).",
  ],
  "/servicos/manutencao-e-acompanhamento": [
    "Manutenção e acompanhamento | Plenitude Centro Auditivo",
    "Limpeza, ajustes e retornos para conferir a audição e o funcionamento do aparelho auditivo ao longo do tempo, em Campo Grande (MS).",
  ],
  "/servicos/tampoes-personalizados": [
    "Tampões personalizados | Plenitude Centro Auditivo",
    "Tampões e protetores moldados ao seu ouvido para natação, proteção da água, ruído no trabalho e pré-molde para ponto musical, em Campo Grande (MS).",
  ],
  "/duvidas": [
    "Dúvidas sobre audição e aparelhos auditivos | Plenitude Centro Auditivo",
    "Respostas sobre perda auditiva, avaliação auditiva e aparelhos auditivos, da Plenitude Centro Auditivo, em Campo Grande (MS).",
  ],
  "/contato": [
    "Contato | Plenitude Centro Auditivo",
    "Rua da Paz, 468, Jardim dos Estados, Campo Grande (MS). Telefones, WhatsApp e e-mail da Plenitude Centro Auditivo.",
  ],
  "/privacidade": [
    "Política de privacidade | Plenitude Centro Auditivo",
    "Como a Plenitude Centro Auditivo trata os seus dados pessoais e os cookies do site.",
  ],
  "/blog": [
    "Blog | Plenitude Centro Auditivo",
    "Artigos sobre audição, perda auditiva, zumbido e aparelhos auditivos, da Plenitude Centro Auditivo, em Campo Grande (MS).",
  ],
  "/lp/avaliacao-auditiva": [
    "Agende sua avaliação auditiva | Plenitude Centro Auditivo",
    "Avaliação auditiva com a fonoaudióloga Luciana Delmondes, em Campo Grande (MS).",
  ],
};

/** Origem do site como o build a lê (`NEXT_PUBLIC_SITE_URL` do `.env.local`). */
const origem = () => env("NEXT_PUBLIC_SITE_URL").replace(/\/+$/, "");

/** O endereço normalizado: `https://x.com` e `https://x.com/` são o mesmo. */
const absoluto = (url: string) => new URL(url).href;

const meta = (page: Page, seletor: string) =>
  page.locator(`meta[${seletor}]`).first().getAttribute("content");

/** Largura e altura de um PNG, lidas do cabeçalho IHDR. */
function tamanhoDoPng(corpo: Buffer) {
  expect(corpo.subarray(1, 4).toString("latin1")).toBe("PNG");
  return { largura: corpo.readUInt32BE(16), altura: corpo.readUInt32BE(20) };
}

async function abrir(page: Page, caminho: string) {
  const resposta = await page.goto(caminho);
  expect(resposta?.status(), caminho).toBe(200);
}

test.describe("seo", () => {
  test("every public page has a unique title and description", async ({ page }) => {
    const titulos = new Map<string, string>();
    const descricoes = new Map<string, string>();
    for (const caminho of PUBLICAS) {
      await abrir(page, caminho);
      const titulo = await page.title();
      const descricao = await meta(page, 'name="description"');
      expect(titulo, caminho).toMatch(/ \| Plenitude Centro Auditivo$/);
      expect(descricao?.trim().length ?? 0, caminho).toBeGreaterThan(30);
      expect(titulos.get(titulo), `título de ${caminho}`).toBeUndefined();
      expect(descricoes.get(descricao!), `descrição de ${caminho}`).toBeUndefined();
      titulos.set(titulo, caminho);
      descricoes.set(descricao!, caminho);
    }
  });

  test("pages without metadata before use the titles and descriptions of the spec", async ({
    page,
  }) => {
    for (const [caminho, [titulo, descricao]] of Object.entries(TABELA)) {
      await abrir(page, caminho);
      await expect(page, caminho).toHaveTitle(titulo);
      expect(await meta(page, 'name="description"'), caminho).toBe(descricao);
    }
  });

  test("every public page has an absolute canonical without the query", async ({ page }) => {
    for (const caminho of [...PUBLICAS, ...COM_BUSCA]) {
      await abrir(page, caminho);
      const esperado = `${origem()}${caminho.split("?")[0]}`;
      const href = await page.locator('link[rel="canonical"]').getAttribute("href");
      expect(href, caminho).toMatch(/^https?:\/\//);
      expect(absoluto(href!), caminho).toBe(absoluto(esperado));
    }
  });

  test("every public page has the open graph and twitter tags", async ({ page }) => {
    for (const caminho of PUBLICAS) {
      await abrir(page, caminho);
      const titulo = await page.title();
      const descricao = await meta(page, 'name="description"');
      expect(await meta(page, 'property="og:title"'), caminho).toBe(titulo);
      expect(await meta(page, 'property="og:description"'), caminho).toBe(descricao);
      expect(absoluto((await meta(page, 'property="og:url"'))!), caminho).toBe(
        absoluto(`${origem()}${caminho}`),
      );
      expect(await meta(page, 'property="og:type"'), caminho).toBe("website");
      expect(await meta(page, 'property="og:locale"'), caminho).toBe("pt_BR");
      expect(await meta(page, 'property="og:image"'), caminho).toMatch(/^https?:\/\/\S+$/);
      expect(await meta(page, 'name="twitter:card"'), caminho).toBe("summary_large_image");
      // Páginas públicas se indexam em produção.
      expect(await meta(page, 'name="robots"'), caminho).toBe("index, follow");
    }
  });

  test("an article with a cover shares the cover and one without shares the default image", async ({
    page,
  }) => {
    const db = serviceClient();
    const slug = "e2e-seo-artigo-com-capa";
    const caminhoCapa = "e2e/seo-capa.jpg";
    await db.from("posts").delete().eq("slug", slug);
    await db.from("media").delete().eq("storage_path", caminhoCapa);
    const { data: media, error: erroMedia } = await db
      .from("media")
      .insert({ storage_path: caminhoCapa, alt: "Capa de teste", width: 1200, height: 630 })
      .select("id")
      .single();
    if (erroMedia) throw erroMedia;
    const { error } = await db.from("posts").insert({
      slug,
      title: "Artigo de teste com capa",
      content_html: "<p>[Texto do artigo.]</p>",
      cover_media_id: media.id,
      status: "published",
      // Antes de todos os outros, para ficar na última página da listagem.
      published_at: "2019-01-01T12:00:00Z",
    });
    if (error) throw error;
    try {
      await abrir(page, `/blog/${slug}`);
      const imagem = await meta(page, 'property="og:image"');
      expect(imagem).toBe(
        `${env("NEXT_PUBLIC_SUPABASE_URL").replace(/\/+$/, "")}/storage/v1/object/public/media/${caminhoCapa}`,
      );
      // O artigo do seed não tem capa: a imagem padrão.
      await abrir(page, "/blog/5-sinais-de-que-voce-nao-esta-ouvindo-bem");
      expect(await meta(page, 'property="og:image"')).toBe(`${origem()}/og/plenitude.png`);
    } finally {
      await db.from("posts").delete().eq("slug", slug);
      await db.from("media").delete().eq("storage_path", caminhoCapa);
    }
  });

  test("every public page has a single h1", async ({ page }) => {
    for (const caminho of [...PUBLICAS, ...COM_BUSCA]) {
      await abrir(page, caminho);
      await expect(page.locator("h1"), caminho).toHaveCount(1);
    }
  });

  // E14 (LN-02, AC 2): o servidor do e2e faz o papel do domínio oficial.
  test("every public page is open to google on the official domain", async ({ request }) => {
    for (const caminho of PUBLICAS) {
      const html = await (await request.get(caminho)).text();
      const robots = [...html.matchAll(/<meta name="robots" content="([^"]*)"/g)].map((m) => m[1]);
      expect(robots, caminho).toEqual(["index, follow"]);
    }
  });

  test("landings booking links the design system and the not found page are noindex", async ({
    page,
  }) => {
    for (const caminho of [
      "/lp/avaliacao-auditiva",
      "/lp/aparelhos-auditivos",
      "/agendamento/link-invalido",
      "/design-system",
      "/pagina-que-nao-existe",
      "/blog/artigo-que-nao-existe",
    ]) {
      await page.goto(caminho);
      const robots = await page
        .locator('meta[name="robots"]')
        .evaluateAll((ms) => ms.map((m) => m.getAttribute("content") ?? ""));
      expect(robots.length, caminho).toBeGreaterThan(0);
      for (const r of robots) expect(r, caminho).toContain("noindex");
    }
  });

  test("the default share image is a 1200 by 630 png", async ({ page, request }) => {
    await abrir(page, "/a-clinica");
    const imagem = new URL((await meta(page, 'property="og:image"'))!);
    expect(imagem.origin).toBe(new URL(origem()).origin);
    expect(imagem.pathname).toBe("/og/plenitude.png");
    expect(await meta(page, 'property="og:image:width"')).toBe("1200");
    expect(await meta(page, 'property="og:image:height"')).toBe("630");
    const resposta = await request.get(imagem.pathname);
    expect(resposta.status()).toBe(200);
    expect(resposta.headers()["content-type"]).toBe("image/png");
    expect(tamanhoDoPng(await resposta.body())).toEqual({ largura: 1200, altura: 630 });
  });

  test("the tab icon is 32 px and the apple icon is 180 px", async ({ page, request }) => {
    await abrir(page, "/");
    for (const [rel, lado] of [
      ["icon", 32],
      ["apple-touch-icon", 180],
    ] as const) {
      const links = page.locator(`link[rel="${rel}"]`);
      await expect(links, rel).toHaveCount(1);
      await expect(links).toHaveAttribute("type", "image/png");
      await expect(links).toHaveAttribute("sizes", `${lado}x${lado}`);
      const resposta = await request.get((await links.getAttribute("href"))!);
      expect(resposta.status(), rel).toBe(200);
      const corpo = await resposta.body();
      expect(tamanhoDoPng(corpo), rel).toEqual({ largura: lado, altura: lado });
      // Fundo transparente: PNG com canal alfa (tipo de cor 6).
      expect(corpo.readUInt8(25), rel).toBe(6);
    }
    // Sem o favicon.ico padrão do Next.
    expect((await request.get("/favicon.ico")).status()).toBe(404);
  });
});
