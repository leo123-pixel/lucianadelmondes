import { expect, type APIRequestContext, test } from "@playwright/test";
import { deleteTestPosts, env, insertTestPosts, serviceClient } from "./db";

/**
 * `/sitemap.xml` e `/robots.txt` (SE-02). O servidor do e2e roda com `VERCEL_ENV=production`.
 * Os dados de teste têm o prefixo `e2e-indexacao-`; o arquivo roda em série e apaga tudo no fim.
 */
test.describe.configure({ mode: "serial" });

const PREFIXO = "e2e-indexacao-";
const MODELO_INATIVO = `${PREFIXO}modelo-inativo`;

const FIXAS = [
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
];

const origem = () => env("NEXT_PUBLIC_SITE_URL").replace(/\/+$/, "");

/** Os `<loc>` do sitemap, na ordem. */
async function enderecos(request: APIRequestContext): Promise<string[]> {
  const resposta = await request.get("/sitemap.xml");
  expect(resposta.status()).toBe(200);
  expect(resposta.headers()["content-type"]).toContain("xml");
  const xml = await resposta.text();
  return [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]!);
}

async function apagarDados() {
  await deleteTestPosts(PREFIXO);
  const { error } = await serviceClient()
    .from("hearing_aid_models")
    .delete()
    .eq("slug", MODELO_INATIVO);
  if (error) throw error;
}

test.describe("indexacao", () => {
  test.beforeAll(apagarDados);
  test.afterAll(apagarDados);

  test("the sitemap lists the public pages the active models and the published posts", async ({
    request,
  }) => {
    const db = serviceClient();
    const { data: modelos, error } = await db
      .from("hearing_aid_models")
      .select("slug")
      .eq("is_active", true);
    if (error) throw error;
    const { data: posts, error: erroPosts } = await db
      .from("posts")
      .select("slug")
      .eq("status", "published")
      .lte("published_at", new Date().toISOString())
      .not("slug", "like", "e2e-%");
    if (erroPosts) throw erroPosts;
    expect(modelos.length).toBe(8);
    expect(posts.length).toBeGreaterThan(0);

    const locs = await enderecos(request);
    for (const loc of locs) expect(loc.startsWith(`${origem()}/`), loc).toBe(true);
    expect(locs.slice(0, FIXAS.length).map((l) => new URL(l).href)).toEqual(
      FIXAS.map((c) => new URL(`${origem()}${c}`).href),
    );
    for (const { slug } of modelos)
      expect(locs).toContain(`${origem()}/aparelhos-auditivos/${slug}`);
    for (const { slug } of posts) expect(locs).toContain(`${origem()}/blog/${slug}`);
  });

  test("the sitemap leaves out inactive models unpublished posts and private pages", async ({
    request,
  }) => {
    const { error } = await serviceClient().from("hearing_aid_models").insert({
      name: "Modelo inativo de teste",
      slug: MODELO_INATIVO,
      summary: "[Resumo de teste.]",
      is_active: false,
    });
    if (error) throw error;
    await insertTestPosts([
      {
        slug: `${PREFIXO}rascunho`,
        title: "Rascunho de indexação",
        status: "draft",
        published_at: null,
      },
      {
        slug: `${PREFIXO}agendado`,
        title: "Agendado de indexação",
        status: "scheduled",
        published_at: "2030-01-01T12:00:00Z",
      },
      {
        slug: `${PREFIXO}futuro`,
        title: "Futuro de indexação",
        status: "published",
        published_at: "2030-01-01T12:00:00Z",
      },
      {
        slug: `${PREFIXO}publicado`,
        title: "Publicado de indexação",
        status: "published",
        published_at: "2019-01-02T12:00:00Z",
      },
    ]);

    const locs = await enderecos(request);
    // O publicado novo entra na hora: o sitemap é lido a cada requisição.
    expect(locs).toContain(`${origem()}/blog/${PREFIXO}publicado`);
    expect(locs).not.toContain(`${origem()}/aparelhos-auditivos/${MODELO_INATIVO}`);
    for (const slug of ["rascunho", "agendado", "futuro"]) {
      expect(locs).not.toContain(`${origem()}/blog/${PREFIXO}${slug}`);
    }
    for (const loc of locs) {
      expect(new URL(loc).pathname, loc).not.toMatch(/^\/(lp|agendamento|design-system)(\/|$)/);
    }
  });

  test("robots in production allows all blocks api and points to the sitemap", async ({
    request,
  }) => {
    const resposta = await request.get("/robots.txt");
    expect(resposta.status()).toBe(200);
    const linhas = (await resposta.text())
      .split("\n")
      .map((l) => l.trim())
      .filter(Boolean);
    expect(linhas).toEqual([
      "User-Agent: *",
      "Allow: /",
      "Disallow: /api/",
      "Disallow: /admin/",
      `Sitemap: ${origem()}/sitemap.xml`,
    ]);
  });
});
