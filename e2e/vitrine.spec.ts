import { expect, type Page, test } from "@playwright/test";
import { env } from "./db";

/**
 * Vitrine Beltone (AP-02, AP-05). O esperado vem do banco local, pela mesma API pública que
 * o site usa: ativos, em `sort_order` e depois nome. Os filtros seguem as regras do spec.
 */
type Modelo = {
  slug: string;
  name: string;
  rechargeable: boolean;
  is_discreet: boolean;
  connectivity: string[];
  hearing_loss_degrees: string[];
};

async function modelosAtivos(): Promise<Modelo[]> {
  const url = new URL("/rest/v1/hearing_aid_models", env("NEXT_PUBLIC_SUPABASE_URL"));
  url.searchParams.set(
    "select",
    "slug,name,rechargeable,is_discreet,connectivity,hearing_loss_degrees",
  );
  url.searchParams.set("is_active", "eq.true");
  url.searchParams.set("order", "sort_order.asc,name.asc");
  const key = env("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY");
  const res = await fetch(url, { headers: { apikey: key } });
  expect(res.ok).toBe(true);
  return (await res.json()) as Modelo[];
}

/** As regras dos 4 chips, como o spec as define (AP-02, AC 3). */
const CHIPS: { label: string; value: string; match: (m: Modelo) => boolean }[] = [
  { label: "Discretos", value: "discretos", match: (m) => m.is_discreet },
  { label: "Recarregáveis", value: "recarregaveis", match: (m) => m.rechargeable },
  {
    label: "Conectam ao celular",
    value: "conectam-ao-celular",
    match: (m) => m.connectivity.includes("app") || m.connectivity.includes("bluetooth"),
  },
  {
    label: "Perdas profundas",
    value: "perdas-profundas",
    match: (m) => m.hearing_loss_degrees.includes("profunda"),
  },
];

const filtros = (page: Page) => page.getByRole("navigation", { name: "Filtrar aparelhos" });
const cartoes = (page: Page) => page.locator('[data-grade="modelos"] > li');

async function nomesNaGrade(page: Page): Promise<string[]> {
  return cartoes(page).locator("h3").allTextContents();
}

/** Os nomes na ordem do catálogo, que a API já devolve: `sort_order`, depois nome. */
function emOrdem(modelos: Modelo[]): string[] {
  return modelos.map((m) => m.name);
}

test.describe("vitrine", () => {
  let catalogo: Modelo[];

  test.beforeAll(async () => {
    catalogo = await modelosAtivos();
    expect(catalogo.length).toBeGreaterThan(0);
  });

  test("vitrine shows one card per active model linking to its page", async ({ page }) => {
    await page.goto("/aparelhos-auditivos");
    await expect(cartoes(page)).toHaveCount(catalogo.length);
    expect(await nomesNaGrade(page)).toEqual(emOrdem(catalogo));
    for (const [i, m] of catalogo.entries()) {
      const link = cartoes(page).nth(i).getByRole("link");
      await expect(link).toHaveAttribute("href", `/aparelhos-auditivos/${m.slug}`);
      await expect(link).toContainText(m.name);
    }
    // As fotos oficiais ficam num painel branco, como o fundo dos arquivos Beltone (AD-028).
    const paineis = page.locator('[data-painel-foto="branco"]');
    await expect(paineis).toHaveCount(catalogo.length);
    for (const painel of await paineis.all()) {
      await expect(painel).toHaveCSS("background-color", "rgb(255, 255, 255)");
    }
  });

  test("vitrine each chip filters the grid and marks itself current", async ({ page }) => {
    await page.goto("/aparelhos-auditivos");
    for (const chip of CHIPS) {
      await filtros(page).getByRole("link", { name: chip.label, exact: true }).click();
      await expect(page).toHaveURL(new RegExp(`\\?filtro=${chip.value}$`));
      const esperados = emOrdem(catalogo.filter(chip.match));
      const current = filtros(page).locator('[aria-current="page"]');
      await expect(current).toHaveCount(1);
      await expect(current).toHaveText(chip.label);
      if (esperados.length === 0) {
        await expect(page.getByText("Nenhum aparelho com esse filtro.")).toBeVisible();
      } else {
        await expect(cartoes(page)).toHaveCount(esperados.length);
        expect(await nomesNaGrade(page)).toEqual(esperados);
      }
    }
    // Pelo menos um chip precisa separar o catálogo, ou o teste não prova o filtro.
    expect(CHIPS.some((c) => catalogo.filter(c.match).length < catalogo.length)).toBe(true);
  });

  test("vitrine todos shows every active model", async ({ page }) => {
    await page.goto("/aparelhos-auditivos?filtro=discretos");
    await filtros(page).getByRole("link", { name: "Todos", exact: true }).click();
    await expect(page).toHaveURL(/\/aparelhos-auditivos$/);
    await expect(filtros(page).locator('[aria-current="page"]')).toHaveText("Todos");
    await expect(cartoes(page)).toHaveCount(catalogo.length);
    expect(await nomesNaGrade(page)).toEqual(emOrdem(catalogo));
  });

  test("vitrine shows the indication notice under the grid", async ({ page }) => {
    await page.goto("/aparelhos-auditivos");
    const aviso = page.getByText(
      "A indicação do aparelho depende da avaliação auditiva e da adaptação com a fonoaudióloga.",
    );
    await expect(aviso).toBeVisible();
    const grade = await cartoes(page).last().boundingBox();
    const caixa = await aviso.boundingBox();
    expect(grade && caixa && caixa.y > grade.y + grade.height).toBe(true);
  });

  test("vitrine ends with the scheduling button", async ({ page }) => {
    await page.goto("/aparelhos-auditivos");
    const main = page.locator("main");
    const ultima = main.locator(":scope > *").last();
    const botao = ultima.getByRole("link", { name: "Agende sua avaliação auditiva" });
    await expect(botao).toBeVisible();
    await expect(botao).toHaveAttribute("href", "/agendar?tipo=avaliacao-auditiva");
  });

  test("vitrine hero keeps the beltone seal on the button line", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/aparelhos-auditivos");
    const hero = page.locator("main > section").first();
    const agende = await hero
      .getByRole("link", { name: "Agende sua avaliação auditiva" })
      .boundingBox();
    const selo = await hero.locator("[data-selo-beltone]").boundingBox();
    expect(agende && selo).toBeTruthy();
    if (!agende || !selo) return;
    // Na mesma linha: o selo começa à direita do botão e o centro vertical dele cai dentro do botão.
    expect(selo.x).toBeGreaterThan(agende.x + agende.width);
    const centro = selo.y + selo.height / 2;
    expect(centro).toBeGreaterThan(agende.y);
    expect(centro).toBeLessThan(agende.y + agende.height);
    await expect(hero.getByRole("img", { name: "Beltone" })).toBeVisible();
  });

  test("vitrine apps section links to apps e acessorios", async ({ page }) => {
    await page.goto("/aparelhos-auditivos");
    const secao = page.locator('[data-vitrine-section="apps"]');
    await expect(secao.getByText("Apps e acessórios", { exact: true })).toBeVisible();
    const link = secao.getByRole("link", { name: "Ver apps e acessórios" });
    await expect(link).toBeVisible();
    await expect(link).toHaveAttribute("href", "/aparelhos-auditivos/apps-e-acessorios");
  });

  test.describe("without javascript", () => {
    test.use({ javaScriptEnabled: false });

    test("vitrine filters work without javascript", async ({ page }) => {
      for (const chip of CHIPS) {
        await page.goto("/aparelhos-auditivos");
        await filtros(page).getByRole("link", { name: chip.label, exact: true }).click();
        await expect(page).toHaveURL(new RegExp(`\\?filtro=${chip.value}$`));
        await expect(filtros(page).locator('[aria-current="page"]')).toHaveText(chip.label);
        const esperados = emOrdem(catalogo.filter(chip.match));
        const visiveis = cartoes(page).locator("h3:visible");
        await expect(visiveis).toHaveCount(esperados.length);
        expect(await visiveis.allTextContents()).toEqual(esperados);
      }
    });
  });
});
