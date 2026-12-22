import { type Browser, expect, type Page, test } from "@playwright/test";
import { type ContaDeTeste, cookieDoPrazo } from "./admin";
import { abrirPainel, apagarContas } from "./agenda-admin";
import { serviceClient } from "./db";
import {
  apagarModelos,
  criarModelo,
  enderecoDe,
  modeloNoBanco,
  nomeDeTeste,
} from "./vitrine-admin";

/**
 * O cadastro da vitrine no navegador (E9, VL-01 a VL-03). Um de cada vez, depois de todos os
 * outros arquivos: o cadastro muda a vitrine e a Home.
 */
test.describe.configure({ mode: "default" });

const VITRINE = "/admin/vitrine";
const NOVO = "/admin/vitrine/novo";

const contas: ContaDeTeste[] = [];

test.beforeAll(apagarModelos);
test.afterEach(async () => {
  await apagarModelos();
  await apagarContas(contas.splice(0));
});

async function abrir(
  browser: Browser,
  caminho: string,
  opts: { semJs?: boolean; papel?: "admin" | "recepcao" } = {},
) {
  const { page } = await abrirPainel(browser, { contas, ...opts });
  await page.goto(caminho);
  return page;
}

const edicao = (id: string) => `${VITRINE}/${id}`;
const campo = (page: Page, nome: string) =>
  page.getByRole("form", { name: "Dados do modelo" }).getByLabel(nome, { exact: true });
const salvar = (page: Page) => page.getByRole("button", { name: "Salvar modelo" }).click();
const linha = (page: Page, nome: string) => page.getByRole("row").filter({ hasText: nome });
/** Os cartões da vitrine pública. */
const noSite = (page: Page, nome: string) =>
  page.locator('[data-grade="modelos"] > li').filter({ hasText: nome });

async function preencher(page: Page, nome: string) {
  await campo(page, "Nome").fill(nome);
  await campo(page, "Resumo").fill("Um resumo de prova.");
}

test.describe("admin vitrine", () => {
  test("shows the card and the new model button", async ({ browser }) => {
    const page = await abrir(browser, VITRINE);
    await expect(page.getByRole("heading", { level: 1, name: "Vitrine" })).toBeVisible();
    await expect(page.getByRole("region", { name: "Modelos na vitrine" })).toBeVisible();
    await page.getByRole("link", { name: "+ Novo modelo" }).click();
    await expect(page).toHaveURL(new RegExp(`${NOVO}$`));
  });

  test("lists the eight models of the catalogue", async ({ browser }) => {
    const { data, error } = await serviceClient()
      .from("hearing_aid_models")
      .select("name, label, is_active, is_featured")
      .order("sort_order")
      .order("name");
    if (error) throw error;
    expect(data).toHaveLength(8);
    const page = await abrir(browser, VITRINE);
    const linhas = page.getByRole("row");
    await expect(linhas).toHaveCount(9);
    for (const [i, m] of data.entries()) {
      const l = linhas.nth(i + 1);
      await expect(l).toContainText(m.name);
      if (m.label) await expect(l).toContainText(m.label);
      await expect(l).toContainText(m.is_active ? "Ativo" : "Oculto");
      await expect(l.getByText("Destaque")).toHaveCount(m.is_featured ? 1 : 0);
      await expect(l.getByRole("link", { name: `Editar ${m.name}` })).toBeVisible();
    }
  });

  test("editar opens the page of that model", async ({ browser }) => {
    const modelo = await criarModelo();
    const page = await abrir(browser, VITRINE);
    await linha(page, modelo.nome).getByRole("link").click();
    await expect(page).toHaveURL(new RegExp(`${edicao(modelo.id)}$`));
    await expect(campo(page, "Nome")).toHaveValue(modelo.nome);
  });

  test("the reception sees the list without buttons", async ({ browser }) => {
    const page = await abrir(browser, VITRINE, { papel: "recepcao" });
    await expect(linha(page, "Beltone Serene")).toBeVisible();
    await expect(page.locator("main").getByRole("link")).toHaveCount(0);
  });

  test("the new model form has every field", async ({ browser }) => {
    const page = await abrir(browser, NOVO);
    for (const nome of [
      ...["Nome", "Rótulo", "Resumo", "Descrição", "Para quem é indicado"],
      ...["Nível de tecnologia", "Recursos", "Cores", "Recarregável", "Discreto"],
    ])
      await expect(campo(page, nome)).toBeVisible();
    for (const nome of ["Grau de perda", "Estilos", "Conexão", "Apps compatíveis"])
      await expect(page.getByRole("group", { name: nome })).toBeVisible();
    await expect(page.locator("main")).not.toContainText(/preço|R\$/i);
  });

  test("a new model is saved hidden and opens its page", async ({ browser }) => {
    const nome = nomeDeTeste();
    const page = await abrir(browser, NOVO);
    await preencher(page, nome);
    await salvar(page);
    await expect(page.getByText("Modelo salvo. Agora envie as fotos.")).toBeVisible();
    const gravado = await modeloNoBanco(nome);
    expect(gravado).toMatchObject({ slug: enderecoDe(nome), is_active: false });
    expect(new URL(page.url()).pathname).toBe(edicao(gravado!.id));
    await page.goto(VITRINE);
    await expect(page.getByRole("row").last()).toContainText(nome);
    await expect(page.getByRole("row").last()).toContainText("Oculto");
  });

  test("an edit saves fields and apps", async ({ browser }) => {
    const modelo = await criarModelo();
    const page = await abrir(browser, edicao(modelo.id));
    await campo(page, "Recursos").fill("Primeiro\n\nSegundo");
    await campo(page, "Severa").check();
    const apps = page.getByRole("group", { name: "Apps compatíveis" }).getByRole("checkbox");
    await apps.first().check();
    await salvar(page);
    await expect(page.getByText("Modelo salvo.", { exact: true })).toBeVisible();
    await expect(campo(page, "Recursos")).toHaveValue("Primeiro\nSegundo");
    await expect(apps.first()).toBeChecked();
    expect(await modeloNoBanco(modelo.nome)).toMatchObject({
      features: ["Primeiro", "Segundo"],
      hearing_loss_degrees: ["severa"],
      model_apps: [{ app_accessory_id: await apps.first().inputValue() }],
    });
    // A segunda gravação na mesma tela usa a versão nova.
    await campo(page, "Rótulo").fill("Outro rótulo");
    await salvar(page);
    await expect.poll(async () => (await modeloNoBanco(modelo.nome))?.label).toBe("Outro rótulo");
  });

  test("an edit shows on the public pages", async ({ browser, page: site }) => {
    const modelo = await criarModelo({ ativo: true, fotos: 1 });
    await site.goto(`/aparelhos-auditivos/${modelo.slug}`);
    await expect(site.getByText("Um resumo de prova.").first()).toBeVisible();
    const page = await abrir(browser, edicao(modelo.id));
    await campo(page, "Resumo").fill("Um resumo novo.");
    await salvar(page);
    await expect(page.getByText("Modelo salvo.", { exact: true })).toBeVisible();
    await site.reload();
    await expect(site.getByText("Um resumo novo.").first()).toBeVisible();
    await site.goto("/aparelhos-auditivos");
    await expect(noSite(site, modelo.nome)).toContainText("Um resumo novo.");
  });

  test("a repeated name is refused", async ({ browser }) => {
    const modelo = await criarModelo();
    const page = await abrir(browser, NOVO);
    for (const nome of [modelo.nome, "Apps e acessórios"]) {
      await preencher(page, nome);
      await salvar(page);
      await expect(campo(page, "Nome")).toHaveAccessibleDescription(
        "Atenção: Já existe um modelo com este nome.",
      );
      await expect(campo(page, "Nome")).toHaveValue(nome);
      await expect(campo(page, "Resumo")).toHaveValue("Um resumo de prova.");
      await page.reload();
    }
  });

  test("teste gratis is refused with the term highlighted", async ({ browser }) => {
    const modelo = await criarModelo();
    const page = await abrir(browser, edicao(modelo.id));
    await campo(page, "Resumo").fill("Faça um teste grátis hoje");
    await salvar(page);
    await expect(page.locator("mark")).toHaveText("teste grátis");
    await expect(
      page.getByText("Este termo não pode aparecer no site. Troque para salvar."),
    ).toBeVisible();
    await expect(campo(page, "Resumo")).toHaveValue("Faça um teste grátis hoje");
    expect((await modeloNoBanco(modelo.nome))?.summary).toBe("Um resumo de prova.");
    await campo(page, "Resumo").fill("Faça uma avaliação");
    await salvar(page);
    await expect(page.getByText("Modelo salvo.", { exact: true })).toBeVisible();
  });

  test("an edit made in another window is refused", async ({ browser }) => {
    const modelo = await criarModelo();
    const page = await abrir(browser, edicao(modelo.id));
    const { error } = await serviceClient()
      .from("hearing_aid_models")
      .update({ summary: "De outra janela." })
      .eq("id", modelo.id);
    if (error) throw error;
    await campo(page, "Resumo").fill("Desta janela.");
    await salvar(page);
    await expect(
      page.getByText(
        "Este modelo mudou enquanto você editava. Recarregue a página para ver a versão atual.",
      ),
    ).toBeVisible();
    await expect(campo(page, "Resumo")).toHaveValue("Desta janela.");
    expect((await modeloNoBanco(modelo.nome))?.summary).toBe("De outra janela.");
    await page.reload();
    await expect(campo(page, "Resumo")).toHaveValue("De outra janela.");
  });

  test("the reception cannot open the form", async ({ browser }) => {
    const modelo = await criarModelo();
    const page = await abrir(browser, NOVO, { papel: "recepcao" });
    await expect(page).toHaveURL(new RegExp(`${VITRINE}$`));
    await page.goto(edicao(modelo.id));
    await expect(page).toHaveURL(new RegExp(`${VITRINE}$`));
  });

  test("show puts the model on the public page", async ({ browser, page: site }) => {
    const modelo = await criarModelo({ fotos: 1 });
    const page = await abrir(browser, edicao(modelo.id));
    await page.getByRole("button", { name: "Mostrar no site" }).click();
    await expect(page.getByText("O modelo já aparece no site.")).toBeVisible();
    await expect(page.getByRole("button", { name: "Ocultar do site" })).toBeVisible();
    await site.goto("/aparelhos-auditivos");
    await expect(noSite(site, modelo.nome)).toBeVisible();
    expect((await site.goto(`/aparelhos-auditivos/${modelo.slug}`))?.status()).toBe(200);
  });

  test("a model without photo stays hidden", async ({ browser }) => {
    const modelo = await criarModelo();
    const page = await abrir(browser, edicao(modelo.id));
    await page.getByRole("button", { name: "Mostrar no site" }).click();
    await expect(
      page.getByText("Envie pelo menos uma foto para mostrar o modelo no site."),
    ).toBeVisible();
    expect((await modeloNoBanco(modelo.nome))?.is_active).toBe(false);
  });

  test("hide removes the model and its page answers 404", async ({ browser, page: site }) => {
    const modelo = await criarModelo({ ativo: true, fotos: 1 });
    const page = await abrir(browser, edicao(modelo.id));
    await page.getByRole("button", { name: "Ocultar do site" }).click();
    await expect(page.getByText("O modelo não aparece mais no site.")).toBeVisible();
    await site.goto("/aparelhos-auditivos");
    await expect(noSite(site, "Beltone Serene")).toBeVisible();
    await expect(noSite(site, modelo.nome)).toHaveCount(0);
    expect((await site.goto(`/aparelhos-auditivos/${modelo.slug}`))?.status()).toBe(404);
  });

  test("a featured model returns to the home", async ({ browser, page: site }) => {
    // Os 3 destaques do catálogo ocupam a Home: um deles sai e volta.
    const { data: serene } = await serviceClient()
      .from("hearing_aid_models")
      .select("id, is_featured, is_active")
      .eq("slug", "beltone-serene")
      .single();
    expect(serene).toMatchObject({ is_featured: true, is_active: true });
    const naHome = site.getByRole("link", { name: /Beltone Serene/ });
    try {
      const page = await abrir(browser, edicao(serene!.id));
      await page.getByRole("button", { name: "Ocultar do site" }).click();
      await expect(page.getByText("O modelo não aparece mais no site.")).toBeVisible();
      await site.goto("/");
      await expect(site.getByRole("link", { name: /Beltone Envision/ }).first()).toBeVisible();
      await expect(naHome).toHaveCount(0);
      await page.getByRole("button", { name: "Mostrar no site" }).click();
      await expect(page.getByText("O modelo já aparece no site.")).toBeVisible();
      await site.reload();
      await expect(naHome.first()).toBeVisible();
    } finally {
      await serviceClient()
        .from("hearing_aid_models")
        .update({ is_active: true })
        .eq("id", serene!.id);
    }
  });

  test("a new name keeps the address", async ({ browser, page: site }) => {
    const modelo = await criarModelo({ ativo: true, fotos: 1 });
    const page = await abrir(browser, edicao(modelo.id));
    const novo = nomeDeTeste();
    await campo(page, "Nome").fill(novo);
    await salvar(page);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(novo);
    expect((await site.goto(`/aparelhos-auditivos/${modelo.slug}`))?.status()).toBe(200);
    await expect(site.getByRole("heading", { level: 1 })).toContainText(novo);
  });

  test("an expired session goes to the login and saves nothing", async ({ browser }) => {
    const nome = nomeDeTeste();
    const page = await abrir(browser, NOVO);
    await preencher(page, nome);
    // Uma pré-carga do menu ainda a caminho gravaria o cookie válido por cima do vencido.
    await page.waitForLoadState("networkidle");
    const contexto = page.context();
    const agora = Date.now();
    const cookie = (await contexto.cookies()).find((c) => c.name === "admin_sessao")!;
    await contexto.addCookies([
      { ...cookie, value: cookieDoPrazo(agora - 3 * 3_600_000, agora - 121 * 60_000) },
    ]);
    await salvar(page);
    await expect(page).toHaveURL(/\/admin\/login\?/);
    expect(new URL(page.url()).searchParams.get("voltar")).toBe(NOVO);
    expect(await modeloNoBanco(nome)).toBeNull();
  });

  test("a missing model shows not found", async ({ browser }) => {
    const page = await abrir(browser, edicao("00000000-0000-4000-8000-000000000000"));
    await expect(page.getByText("Modelo não encontrado.")).toBeVisible();
    await page.getByRole("link", { name: "Voltar para a vitrine" }).click();
    await expect(page).toHaveURL(new RegExp(`${VITRINE}$`));
  });
});
