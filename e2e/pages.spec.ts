import AxeBuilder from "@axe-core/playwright";
import { type APIRequestContext, expect, type Page, test } from "@playwright/test";
import {
  bookWithLinks,
  deleteTestPosts,
  insertTestPosts,
  serviceClient,
  testIp,
  testWhatsapp,
} from "./db";
import { FONT_SCALE_KEY } from "../src/components/site/font-size-toggle";
import { findFirstPerson } from "../src/lib/compliance/first-person";
import { findForbiddenTerms } from "../src/lib/compliance/forbidden-terms";
import { DEFAULT_WHATSAPP_MESSAGE, whatsappMessageFor } from "../src/content/whatsapp";
import { lerSitemap } from "../src/lib/qualidade/sitemap";
import { PAGINAS_FIXAS } from "../src/lib/seo/indexacao";

/** Páginas do grupo (site) deste épico. Cada tarefa acrescenta a sua. */
export const SITE_PAGES = [
  "/",
  "/a-clinica",
  "/servicos",
  "/servicos/avaliacao-auditiva",
  "/servicos/adaptacao-de-aparelho-auditivo",
  "/servicos/manutencao-e-acompanhamento",
  "/servicos/tampoes-personalizados",
  "/duvidas",
  "/contato",
  "/privacidade",
  // E3: a vitrine, as páginas dos 8 modelos do seed e a de apps e acessórios.
  "/aparelhos-auditivos",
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
  "/aparelhos-auditivos/apps-e-acessorios",
  // E11: a listagem do blog, uma busca, uma categoria e o artigo da captura.
  "/blog",
  "/blog?q=zumbido",
  "/blog?categoria=perda-auditiva",
  "/blog/5-sinais-de-que-voce-nao-esta-ouvindo-bem",
];

/**
 * Landings deste épico: layout próprio, sem menu, com o WhatsApp flutuante (Q24). O E5
 * soma `/agendar`, que usa a mesma moldura.
 */
export const LANDING_PAGES = ["/lp/avaliacao-auditiva", "/lp/aparelhos-auditivos", "/agendar"];

/** Todas as rotas públicas do épico, na varredura de conformidade (PG-13, PG-14). */
// A página 404 também é do épico (PG-01 AC3), e a do link inválido do E5 (BK-06, AC 5).
const ALL_PAGES = [
  ...SITE_PAGES,
  ...LANDING_PAGES,
  "/pagina-que-nao-existe",
  "/agendamento/link-invalido",
];

/**
 * Vistas do E5 que só existem com estado: as 4 páginas do link (reagendar e cancelar com
 * token válido, link vencido e link a menos de 24 horas) e os passos 2 a 5 de `/agendar`.
 * Os links nascem no `beforeAll` de cada worker; o passo 5 grava um agendamento de verdade.
 */
type Vista = string | { nome: string; abrir: (page: Page) => Promise<void> };

const HORA = 60 * 60_000;
const linksDoWorker: Record<string, string> = {};
const whatsappsDoWorker: string[] = [];

async function irAoPasso(page: Page, passo: 2 | 3 | 4 | 5) {
  await page.goto("/agendar?tipo=avaliacao-auditiva");
  await page.getByRole("button", { name: "Continuar" }).click();
  await expect(
    page.getByRole("heading", { level: 2, name: "Como prefere ser atendido?" }),
  ).toBeFocused();
  if (passo === 2) return;
  await page.getByRole("radio", { name: /Presencial/ }).check();
  await page.getByRole("button", { name: "Continuar" }).click();
  const dias = page.getByRole("group", { name: "Dias com horário livre" }).getByRole("button");
  await expect(dias.first()).toBeVisible();
  if (passo === 3) return;
  // O último dia livre e um horário ao acaso: o primeiro dia é o que outros testes leem.
  await dias.last().click();
  await expect(dias.last()).toHaveAttribute("aria-pressed", "true");
  const horarios = await page
    .getByRole("group", { name: /^Horários de / })
    .getByRole("button")
    .all();
  await horarios[Math.floor(Math.random() * horarios.length)]!.click();
  await page.getByRole("button", { name: "Continuar" }).click();
  await expect(page.getByRole("heading", { level: 2, name: "Seus dados" })).toBeFocused();
  if (passo === 4) return;
  const whatsapp = testWhatsapp();
  whatsappsDoWorker.push(whatsapp);
  await page.getByRole("textbox", { name: "Nome" }).fill("Paciente Varredura");
  await page.getByRole("textbox", { name: "WhatsApp" }).fill(whatsapp);
  await page.getByRole("textbox", { name: "E-mail" }).fill("varredura@teste.local");
  await page.getByRole("checkbox", { name: "Li e aceito a Política de privacidade" }).check();
  await page.getByRole("button", { name: "Confirmar agendamento" }).click();
  await expect(
    page.getByRole("heading", { level: 2, name: "Agendamento confirmado" }),
  ).toBeFocused();
}

const VISTAS_DA_AGENDA: Vista[] = [
  ...([2, 3, 4, 5] as const).map((passo) => ({
    nome: `/agendar passo ${passo}`,
    abrir: (page: Page) => irAoPasso(page, passo),
  })),
  ...Object.entries({
    reagendar: "Mudar o horário",
    cancelar: "Cancelar o agendamento",
    vencido: "Este link não vale mais.",
    prazo: "Faltam menos de 24 horas para o seu horário.",
  }).map(([qual, marca]) => ({
    nome: `/agendamento (${qual})`,
    abrir: async (page: Page) => {
      const resposta = await page.goto(`/agendamento/${linksDoWorker[qual]}`);
      expect(resposta?.status(), qual).toBe(200);
      await expect(page.getByText(marca).first(), qual).toBeVisible();
    },
  })),
];

/** As páginas e as vistas da varredura de 320 px (C63, C64, C65). */
const VISTAS: Vista[] = [...ALL_PAGES, ...VISTAS_DA_AGENDA];

const nomeDa = (v: Vista) => (typeof v === "string" ? v : v.nome);

/**
 * Vistas que a varredura de termos e de axe cobre fora do sitemap (QA-02, AC 2): busca e
 * categoria do blog, a 404, o link inválido, as landings, os passos do `/agendar` e as
 * páginas do link. O resto vem de `/sitemap.xml` (QA-02, AC 1).
 */
const FORA_DO_SITEMAP: Vista[] = [
  "/blog?q=zumbido",
  "/blog?categoria=perda-auditiva",
  "/pagina-que-nao-existe",
  "/agendamento/link-invalido",
  ...LANDING_PAGES,
  ...VISTAS_DA_AGENDA,
];

/** Os caminhos de `/sitemap.xml`; falha sem 200, sem URL ou com URL de outro host. */
async function caminhosDoSitemap(request: APIRequestContext, baseURL: string) {
  const resposta = await request.get("/sitemap.xml");
  return lerSitemap({
    status: resposta.status(),
    xml: await resposta.text(),
    host: new URL(baseURL).host,
  });
}

/** A varredura de termos e de axe: cada caminho do sitemap e as vistas fora dele, uma vez. */
function vistasDaVarredura(caminhos: string[]): Vista[] {
  const vistas: Vista[] = [...caminhos];
  for (const v of FORA_DO_SITEMAP) {
    if (!vistas.some((x) => nomeDa(x) === nomeDa(v))) vistas.push(v);
  }
  return vistas;
}

/** Caminhos do sitemap lidos no `beforeAll` de cada worker. */
let caminhosDoWorker: string[] = [];
const abrirVista = async (page: Page, v: Vista) =>
  typeof v === "string" ? void (await page.goto(v)) : v.abrir(page);

async function limparAgenda(whatsapps: string[]) {
  const db = serviceClient();
  const { data } = await db.from("patients").select("id").in("whatsapp", whatsapps);
  const ids = (data ?? []).map((p) => p.id);
  if (ids.length) {
    await db.from("appointments").delete().in("patient_id", ids);
    await db.from("patients").delete().in("id", ids);
  }
}

/** Telefone no formato de exibição: (67) 99127-2015, (67) 3301-9858. */
const PHONE = /\(\d{2}\)\s?\d{4,5}-\d{4}/g;

/**
 * Voz do visitante, que fala de si mesmo de propósito e não é a voz da clínica nem da
 * Luciana (leitura de PG-14 AC4 registrada no spec): as perguntas do FAQ (summary), os
 * cartões e a faixa de queixas, o botão final da landing, os depoimentos e o "Quero
 * conhecer" do cartão de modelo, e os botões do visitante na página do modelo e no
 * formulário de lead ([data-voz-visitante]). A seção da fundadora é a voz da Luciana.
 */
const VISITOR_VOICE =
  "[data-founder], summary, [data-card-queixa], [data-faixa-queixas], [data-lp-final], [data-depoimento], [data-cta-modelo], [data-voz-visitante]";

/**
 * Texto dos artigos do blog, que são assinados pela Luciana e podem falar na primeira pessoa
 * (CLAUDE.md, Voz): título, resumo e capa nos cartões, no destaque e nos relacionados, e o
 * título, o resumo e o texto na página do artigo. O texto fixo das páginas do blog continua
 * na varredura.
 */
const SIGNED_ARTICLE =
  "[data-post], [data-destaque-artigo], [data-relacionado], header:has([data-artigo-autoria]) h1, [data-artigo-resumo], [data-corpo-artigo]";

/** Texto visível da página, sem o que casa com `exclude`. */
async function visibleText(page: Page, exclude?: string) {
  return page.evaluate((selector) => {
    const clone = document.body.cloneNode(true) as HTMLElement;
    clone
      .querySelectorAll(`script, style, template, noscript${selector ? `, ${selector}` : ""}`)
      .forEach((el) => el.remove());
    return clone.innerText || clone.textContent || "";
  }, exclude ?? "");
}

const IDENTIFICATION =
  "Plenitude Centro Auditivo · CNPJ 66.299.768/0001-16 · Luciana Delmondes, Fonoaudióloga";

test.describe("pages", () => {
  test.use({ extraHTTPHeaders: { "x-forwarded-for": testIp() } });

  test.beforeAll(async ({ playwright }, info) => {
    const api = await playwright.request.newContext({ baseURL: info.project.use.baseURL });
    caminhosDoWorker = await caminhosDoSitemap(api, info.project.use.baseURL!);
    const resposta = await api.get("/api/horarios?tipo=avaliacao-auditiva");
    const { days } = (await resposta.json()) as { days: { times: string[] }[] };
    await api.dispose();
    const limite = Date.now() + 26 * HORA;
    const livres = days.flatMap((d) => d.times).filter((t) => new Date(t).getTime() > limite);
    const agendar = () => {
      const whatsapp = testWhatsapp();
      whatsappsDoWorker.push(whatsapp);
      return bookWithLinks({
        typeSlug: "avaliacao-auditiva",
        modality: "presencial",
        instantes: livres,
        whatsapp,
      });
    };
    const db = serviceClient();
    const valido = await agendar();
    linksDoWorker.reagendar = valido.rescheduleToken;
    linksDoWorker.cancelar = valido.cancelToken;
    const vencido = await agendar();
    await db.from("appointments").update({ status: "cancelado" }).eq("id", vencido.appointmentId);
    linksDoWorker.vencido = vencido.rescheduleToken;
    const prazo = await agendar();
    // Entre 2 e 12 horas daqui, num minuto livre: outro worker pode ter pegado o mesmo.
    for (let tentativa = 0; ; tentativa++) {
      const minutos = 120 + Math.floor(Math.random() * 600);
      const inicio = new Date(Math.ceil((Date.now() + minutos * 60_000) / 60_000) * 60_000);
      const { error } = await db
        .from("appointments")
        .update({
          starts_at: inicio.toISOString(),
          ends_at: new Date(inicio.getTime() + 40 * 60_000).toISOString(),
        })
        .eq("id", prazo.appointmentId);
      if (!error) break;
      if (tentativa === 20) throw error;
    }
    linksDoWorker.prazo = prazo.rescheduleToken;
  });

  test.afterAll(async () => {
    await limparAgenda(whatsappsDoWorker.splice(0));
  });

  test("site pages render header footer and whatsapp", async ({ page }) => {
    // Toda página pública responde 200 (DB-08 AC2): a 404 também tem cabeçalho e rodapé.
    for (const path of LANDING_PAGES) {
      const response = await page.goto(path);
      expect(response?.status(), path).toBe(200);
    }
    for (const path of SITE_PAGES) {
      const response = await page.goto(path);
      expect(response?.status(), path).toBe(200);
      const header = page.getByRole("banner");
      await expect(header, path).toBeVisible();
      await expect(header.getByRole("link", { name: "Agendar avaliação" }), path).toBeVisible();
      // Rodapé completo: as três colunas e a linha de identificação.
      const footer = page.getByRole("contentinfo");
      for (const column of ["Navegação", "Atendimento", "Redes"]) {
        await expect(footer.getByText(column, { exact: true }), `${path} ${column}`).toBeVisible();
      }
      await expect(footer.getByText(IDENTIFICATION, { exact: false }), path).toBeVisible();
      const whatsapp = page.getByRole("link", { name: "Conversar no WhatsApp" }).last();
      await expect(whatsapp, path).toBeVisible();
      await expect(whatsapp, path).toHaveAttribute(
        "href",
        /^https:\/\/wa\.me\/5567991272015\?text=/,
      );
      // A mensagem é a da página, não qualquer texto; no blog, a padrão (achado 4 do
      // Verifier do E11, BP-08 AC 3).
      const destino = new URL((await whatsapp.getAttribute("href"))!);
      // A página de um modelo desenha o seu, com o nome do aparelho (conferido em modelo.spec).
      const paginaDeModelo = /^\/aparelhos-auditivos\/(?!apps-e-acessorios$)[^/?]+$/.test(path);
      if (!paginaDeModelo) {
        expect(destino.searchParams.get("text"), path).toBe(whatsappMessageFor(path));
      }
      if (path.startsWith("/blog")) {
        expect(destino.searchParams.get("text"), path).toBe(DEFAULT_WHATSAPP_MESSAGE);
      }

      // No celular, as mesmas informações do desktop numa coluna (AD-025).
      await page.setViewportSize({ width: 390, height: 844 });
      await expect(footer.locator("[data-footer-whatsapp]"), `${path} 390`).toHaveText(
        "WhatsApp (67) 99127-2015",
      );
      for (const column of ["Navegação", "Atendimento", "Redes"]) {
        await expect(
          footer.getByText(column, { exact: true }),
          `${path} 390 ${column}`,
        ).toBeVisible();
      }
      for (const texto of [
        "Rua da Paz, 468, Jardim dos Estados, Campo Grande/MS",
        "Teleconsulta para todo o MS",
        "Fixo (67) 3301-9858",
        IDENTIFICATION,
      ]) {
        await expect(
          footer.getByText(texto, { exact: false }).first(),
          `${path} 390`,
        ).toBeVisible();
      }
      await expect(whatsapp, `${path} 390`).toBeVisible();
      await page.setViewportSize({ width: 1280, height: 720 });
    }
  });

  test("unknown path answers 404 with home link and cta", async ({ page }) => {
    const response = await page.goto("/nao-existe");
    expect(response?.status()).toBe(404);
    const main = page.getByRole("main");
    await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
    await expect(main.getByRole("link", { name: "Voltar para o início" })).toHaveAttribute(
      "href",
      "/",
    );
    await expect(main.getByRole("link", { name: "Agende sua avaliação auditiva" })).toHaveAttribute(
      "href",
      "/agendar",
    );
    // A 404 também tem a moldura do site, com a linha de identificação.
    await expect(
      page.getByRole("contentinfo").getByText(IDENTIFICATION, { exact: false }),
    ).toBeVisible();
  });

  test("every phone is a tel link in international format", async ({ page }) => {
    for (const path of ALL_PAGES) {
      await page.goto(path);
      const phones = await page.evaluate((source) => {
        const pattern = new RegExp(source, "g");
        const found: Array<{ text: string; href: string | null }> = [];
        const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
        for (let node = walker.nextNode(); node; node = walker.nextNode()) {
          const parent = node.parentElement;
          if (!parent || parent.closest("script, style, template")) continue;
          for (const match of node.textContent?.match(pattern) ?? []) {
            found.push({
              text: match,
              href: parent.closest("a")?.getAttribute("href") ?? null,
            });
          }
        }
        return found;
      }, PHONE.source);
      expect(phones.length, path).toBeGreaterThan(0);
      for (const { text, href } of phones) {
        expect(href, `${path} ${text}`).toBe(`tel:+55${text.replace(/\D/g, "")}`);
      }
    }
  });

  test("no page contains a forbidden term or Dra", async ({ page }) => {
    test.setTimeout(120_000);
    for (const vista of vistasDaVarredura(caminhosDoWorker)) {
      const path = nomeDa(vista);
      await abrirVista(page, vista);
      const text = await visibleText(page);
      const html = await page.content();
      expect(findForbiddenTerms(text), path).toEqual([]);
      // Atributos (title, alt, aria-label) e links também contam.
      const attributes = await page.evaluate(() =>
        [...document.querySelectorAll("[alt], [title], [aria-label]")]
          .map((el) =>
            ["alt", "title", "aria-label"].map((a) => el.getAttribute(a) ?? "").join(" "),
          )
          .join(" "),
      );
      expect(findForbiddenTerms(attributes), path).toEqual([]);
      expect(html, path).not.toMatch(/\bDra\b\.?/);
    }
  });

  test("every page shows the identification line", async ({ page }) => {
    for (const path of ALL_PAGES) {
      await page.goto(path);
      await expect(page.getByRole("contentinfo").getByText(IDENTIFICATION), path).toBeVisible();
    }
  });

  test("italianno appears at most once per page", async ({ page }) => {
    for (const path of ALL_PAGES) {
      await page.goto(path);
      await page.evaluate(() => document.fonts.ready);
      const italianno = await page.evaluate(
        () =>
          [...document.querySelectorAll("body *")].filter(
            (el) =>
              el.checkVisibility() &&
              /Italianno/.test(getComputedStyle(el).fontFamily) &&
              [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent?.trim()),
          ).length,
      );
      expect(italianno, path).toBeLessThanOrEqual(1);
    }
  });

  test("no first person outside the founder section", async ({ page }) => {
    for (const path of ALL_PAGES) {
      await page.goto(path);
      const text = await visibleText(page, `${VISITOR_VOICE}, ${SIGNED_ARTICLE}`);
      expect(findFirstPerson(text), path).toBeNull();
    }
  });

  test("no horizontal overflow at 320px at both font scales", async ({ page }) => {
    test.setTimeout(120_000);
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.setViewportSize({ width: 320, height: 800 });
    for (const scale of ["base", "lg"]) {
      if (scale === "lg") {
        await page.addInitScript((key) => localStorage.setItem(key, "lg"), FONT_SCALE_KEY);
      }
      for (const vista of VISTAS) {
        const path = nomeDa(vista);
        await abrirVista(page, vista);
        await page.evaluate(() => document.fonts.ready);
        const result = await page.evaluate(() => ({
          root: parseFloat(getComputedStyle(document.documentElement).fontSize),
          width: document.documentElement.clientWidth,
          scroll: document.documentElement.scrollWidth,
        }));
        expect(result.root, `${path} ${scale}`).toBeCloseTo(scale === "lg" ? 18 : 16, 1);
        expect(result.scroll, `${path} ${scale}`).toBeLessThanOrEqual(result.width);
      }
    }
  });

  test("every page passes axe", async ({ page }) => {
    test.setTimeout(240_000);
    await page.emulateMedia({ reducedMotion: "reduce" });
    for (const viewport of [
      { width: 1440, height: 900 },
      { width: 390, height: 844 },
    ]) {
      await page.setViewportSize(viewport);
      for (const vista of vistasDaVarredura(caminhosDoWorker)) {
        const path = nomeDa(vista);
        await abrirVista(page, vista);
        await page.evaluate(() => document.fonts.ready);
        const { violations } = await new AxeBuilder({ page })
          .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
          .analyze();
        const graves = violations.filter((v) => v.impact === "serious" || v.impact === "critical");
        expect(
          graves.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`),
          `${path} @${viewport.width}`,
        ).toEqual([]);
      }
    }
  });
  test("the scan covers every path of the sitemap", async ({ request, baseURL }) => {
    // O que o banco publica hoje, fora os dados de teste de outros arquivos (prefixo e2e-).
    const db = serviceClient();
    const { data: modelos, error } = await db
      .from("hearing_aid_models")
      .select("slug")
      .eq("is_active", true)
      .not("slug", "like", "e2e-%");
    if (error) throw error;
    const { data: posts, error: erroPosts } = await db
      .from("posts")
      .select("slug")
      .eq("status", "published")
      .lte("published_at", new Date().toISOString())
      .not("slug", "like", "e2e-%");
    if (erroPosts) throw erroPosts;
    expect(modelos.length).toBeGreaterThan(0);
    expect(posts.length).toBeGreaterThan(0);
    const esperados = [
      ...PAGINAS_FIXAS,
      ...modelos.map((m) => `/aparelhos-auditivos/${m.slug}`),
      ...posts.map((p) => `/blog/${p.slug}`),
    ];

    // A lista que os testes de termos e de axe varrem neste worker.
    const varridos = vistasDaVarredura(caminhosDoWorker).map(nomeDa);
    for (const caminho of esperados) expect(varridos, caminho).toContain(caminho);

    // E cada caminho do sitemap de agora, uma vez só.
    const agora = await caminhosDoSitemap(request, baseURL!);
    const varredura = vistasDaVarredura(agora).map(nomeDa);
    for (const caminho of agora) {
      expect(
        varredura.filter((v) => v === caminho),
        caminho,
      ).toHaveLength(1);
    }
  });

  test("the scan keeps the views outside the sitemap", async ({ request, baseURL }) => {
    const sitemap = await caminhosDoSitemap(request, baseURL!);
    const varredura = vistasDaVarredura(sitemap).map(nomeDa);
    const fora = [
      "/blog?q=zumbido",
      "/blog?categoria=perda-auditiva",
      "/pagina-que-nao-existe",
      "/agendamento/link-invalido",
      "/lp/avaliacao-auditiva",
      "/lp/aparelhos-auditivos",
      "/agendar passo 2",
      "/agendar passo 3",
      "/agendar passo 4",
      "/agendar passo 5",
      "/agendamento (reagendar)",
      "/agendamento (cancelar)",
      "/agendamento (vencido)",
      "/agendamento (prazo)",
    ];
    for (const vista of fora) {
      expect(sitemap, vista).not.toContain(vista);
      expect(varredura, vista).toContain(vista);
    }
    // O /agendar está no sitemap e nas landings: entra uma vez.
    expect(sitemap).toContain("/agendar");
    expect(varredura.filter((v) => v === "/agendar")).toHaveLength(1);
  });

  test("a new published article enters the scan", async ({ page, request, baseURL }) => {
    const prefixo = `e2e-varredura-${test.info().workerIndex}-`;
    const slug = `${prefixo}${Date.now()}`;
    const marca = `Marca da varredura ${slug}`;
    await deleteTestPosts(prefixo);
    try {
      // Data antiga e sem categoria: fica fora do topo da listagem e das categorias que outros
      // testes leem.
      await insertTestPosts([
        {
          slug,
          title: "Artigo novo da varredura",
          content_html: `<p>${marca}</p>`,
          status: "published",
          published_at: "2018-01-03T12:00:00Z",
        },
      ]);
      const caminho = `/blog/${slug}`;
      const vista = vistasDaVarredura(await caminhosDoSitemap(request, baseURL!)).find(
        (v) => nomeDa(v) === caminho,
      );
      expect(vista, caminho).toBeDefined();

      // A varredura abre a página do artigo e lê o texto dele.
      await abrirVista(page, vista!);
      const texto = await visibleText(page);
      expect(texto).toContain(marca);
      expect(findForbiddenTerms(texto), caminho).toEqual([]);
      expect(await page.content(), caminho).not.toMatch(/\bDra\b\.?/);
    } finally {
      await deleteTestPosts(prefixo);
    }
  });
});
