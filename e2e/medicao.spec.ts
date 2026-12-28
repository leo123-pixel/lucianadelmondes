import { expect, type Page, test } from "@playwright/test";
import { bookWithLinks, deleteLeads, serviceClient, testIp, testWhatsapp } from "./db";
import {
  enviosAds,
  enviosGa4,
  enviosMeta,
  interceptarFerramentas,
  type Pedido,
} from "./ferramentas";

/**
 * Ferramentas e conversões no navegador (E13, CK-02 e CV-01). O build do e2e tem códigos de
 * teste (playwright.config.ts); os scripts são imitações que fazem os pedidos de envio,
 * interceptados aqui. Nenhum pedido sai para o Google nem para o Meta.
 */
test.use({ storageState: { cookies: [], origins: [] } });

const GA4 = "G-TESTE00000";
const aviso = (page: Page) => page.getByRole("region", { name: "Aviso de cookies" });

const dasFerramentas = (pedidos: Pedido[]) => pedidos.map((p) => p.url.href);
const scriptsGoogle = (pedidos: Pedido[]) =>
  pedidos.filter((p) => p.host === "www.googletagmanager.com");
const scriptsMeta = (pedidos: Pedido[]) => pedidos.filter((p) => p.host === "connect.facebook.net");

/** Cookies que as ferramentas gravariam. */
async function cookiesDasFerramentas(page: Page) {
  const todos = await page.context().cookies();
  return todos.filter((c) => /^(_ga|_gid|_gcl|_fbp|_fbc)/.test(c.name)).map((c) => c.name);
}

async function aceitarTodos(page: Page) {
  await expect(aviso(page)).toBeVisible();
  await aviso(page).getByRole("button", { name: "Aceitar todos" }).click();
  await expect(aviso(page)).toHaveCount(0);
}

/** Navega pelo link do menu, sem recarregar a página. */
async function irPeloMenu(page: Page, nome: string, caminho: string) {
  await page
    .getByRole("banner")
    .getByRole("link", { name: nome, exact: true })
    .filter({ visible: true })
    .first()
    .click();
  await expect(page).toHaveURL(new RegExp(`${caminho}$`));
}

/** Os links de WhatsApp e telefone não saem da página no teste; o registro continua. */
async function semSairDaPagina(page: Page) {
  await page.evaluate(() =>
    document.addEventListener("click", (e) => {
      const a = (e.target as Element | null)?.closest?.("a[href]");
      const href = a?.getAttribute("href") ?? "";
      if (href.startsWith("tel:") || href.startsWith("https://wa.me/")) e.preventDefault();
    }),
  );
}

test.describe("medicao", () => {
  test("no request to the tools before the choice or with only the necessary", async ({ page }) => {
    const pedidos = await interceptarFerramentas(page);
    await page.goto("/");
    await expect(aviso(page)).toBeVisible();
    await irPeloMenu(page, "A clínica", "/a-clinica");
    await page.goto("/lp/avaliacao-auditiva");
    await page.goto("/agendar");
    await page.waitForLoadState("networkidle");
    // Sem escolha: nenhum pedido, nenhuma função, nenhum cookie das ferramentas.
    expect(dasFerramentas(pedidos)).toEqual([]);
    expect(
      await page.evaluate(() => {
        const w = window as unknown as Record<string, unknown>;
        return [typeof w.gtag, typeof w.fbq];
      }),
    ).toEqual(["undefined", "undefined"]);
    expect(await cookiesDasFerramentas(page)).toEqual([]);

    // "Só os necessários": continua assim, nesta página e nas próximas.
    await aviso(page).getByRole("button", { name: "Só os necessários" }).click();
    await page.goto("/");
    await irPeloMenu(page, "Serviços", "/servicos");
    await semSairDaPagina(page);
    await page.locator("[data-whatsapp]").filter({ visible: true }).click();
    await page.waitForLoadState("networkidle");
    expect(dasFerramentas(pedidos)).toEqual([]);
    expect(await cookiesDasFerramentas(page)).toEqual([]);
  });

  test("accepting loads the tools without a reload and sends the page view", async ({ page }) => {
    const pedidos = await interceptarFerramentas(page);
    let carregamentos = 0;
    page.on("load", () => carregamentos++);
    await page.goto("/contato");
    await expect(aviso(page)).toBeVisible();
    // Marca na página: se ela recarregar, a marca some.
    await page.evaluate(() => ((window as unknown as { __marca: number }).__marca = 1));
    expect(dasFerramentas(pedidos)).toEqual([]);

    await aceitarTodos(page);
    await expect.poll(() => enviosGa4(pedidos).length).toBeGreaterThan(0);
    await expect.poll(() => enviosMeta(pedidos).length).toBeGreaterThan(0);
    // Um gtag.js (GA4 e Google Ads) e um fbevents.js, na mesma página.
    expect(scriptsGoogle(pedidos).map((p) => p.url.pathname + p.url.search)).toEqual([
      `/gtag/js?id=${GA4}`,
    ]);
    expect(scriptsMeta(pedidos).map((p) => p.url.pathname)).toEqual(["/en_US/fbevents.js"]);
    expect(await page.evaluate(() => (window as unknown as { __marca?: number }).__marca)).toBe(1);
    expect(carregamentos).toBe(1);
    // A visita da página aberta.
    expect(enviosGa4(pedidos)).toEqual([
      expect.objectContaining({ en: "page_view", tid: GA4, "ep.page_path": "/contato" }),
    ]);
    expect(enviosMeta(pedidos)).toEqual([
      expect.objectContaining({ ev: "PageView", id: "000000000000000" }),
    ]);
  });

  test("a new page sends a new page view", async ({ page }) => {
    const pedidos = await interceptarFerramentas(page);
    await page.goto("/");
    await aceitarTodos(page);
    // Com a suíte inteira em paralelo, o envio pode passar dos 5 segundos padrão: cada passo
    // espera a visita da página anterior antes de seguir, com mais prazo.
    const visitas = () => enviosGa4(pedidos).map((e) => `${e.en} ${e["ep.page_path"]}`);
    const prazo = { timeout: 15_000 };
    await expect.poll(visitas, prazo).toEqual(["page_view /"]);

    await irPeloMenu(page, "A clínica", "/a-clinica");
    await expect.poll(visitas, prazo).toEqual(["page_view /", "page_view /a-clinica"]);
    await irPeloMenu(page, "Serviços", "/servicos");
    await expect
      .poll(visitas, prazo)
      .toEqual(["page_view /", "page_view /a-clinica", "page_view /servicos"]);
    // Carregada do zero, com a escolha guardada, a página também manda a visita.
    await page.goto("/duvidas");
    await page.waitForLoadState("load");
    await expect
      .poll(visitas, prazo)
      .toEqual([
        "page_view /",
        "page_view /a-clinica",
        "page_view /servicos",
        "page_view /duvidas",
      ]);
    await expect
      .poll(() => enviosMeta(pedidos).filter((e) => e.ev === "PageView").length, prazo)
      .toBe(4);
  });

  test("withdrawing the choice stops the requests", async ({ page }) => {
    const pedidos = await interceptarFerramentas(page);
    await page.goto("/contato");
    await aceitarTodos(page);
    await expect.poll(() => enviosMeta(pedidos).length).toBe(1);

    // Retira o aceite pelas preferências do rodapé. O aviso fechado devolve o espaço que
    // reservava no fim da página: tenta até o clique abrir as preferências.
    await expect(async () => {
      await page
        .getByRole("contentinfo")
        .getByRole("button", { name: "Preferências de cookies" })
        .click();
      await expect(aviso(page)).toBeVisible({ timeout: 1000 });
    }).toPass();
    await aviso(page)
      .getByRole("checkbox", { name: /^Estatística/ })
      .uncheck();
    await aviso(page)
      .getByRole("checkbox", { name: /^Marketing/ })
      .uncheck();
    await aviso(page).getByRole("button", { name: "Salvar escolha" }).click();
    await expect(aviso(page)).toHaveCount(0);
    const antes = pedidos.length;

    // Daqui em diante, nada: nem visita, nem clique.
    await irPeloMenu(page, "A clínica", "/a-clinica");
    await semSairDaPagina(page);
    await page.locator("[data-whatsapp]").filter({ visible: true }).click();
    await page.waitForLoadState("networkidle");
    await page.waitForTimeout(500);
    expect(dasFerramentas(pedidos.slice(antes))).toEqual([]);
    expect(await cookiesDasFerramentas(page)).toEqual([]);
  });

  test("whatsapp and phone clicks reach the tools", async ({ page }) => {
    const pedidos = await interceptarFerramentas(page);
    await page.goto("/contato");
    await aceitarTodos(page);
    await semSairDaPagina(page);

    await page.locator("[data-whatsapp]").filter({ visible: true }).click();
    await page.locator('main a[href^="tel:"]').first().click();
    const linha = await page
      .locator('main a[href^="tel:"]')
      .first()
      .getAttribute("href")
      .then((h) => ((h ?? "").replace(/\D/g, "").length === 13 ? "mobile" : "landline"));

    await expect
      .poll(() => enviosGa4(pedidos).filter((e) => e.en !== "page_view"))
      .toEqual([
        expect.objectContaining({ en: "whatsapp_click", "ep.path": "/contato" }),
        expect.objectContaining({ en: "phone_click", "ep.path": "/contato", "ep.line": linha }),
      ]);
    // Ao Meta só o evento, sem parâmetros.
    await expect
      .poll(() => enviosMeta(pedidos).filter((e) => e.ev !== "PageView"))
      .toEqual([
        { id: "000000000000000", ev: "Contact" },
        { id: "000000000000000", ev: "Contact" },
      ]);
    // Sem rótulo de conversão para cliques no build de teste: nada ao Google Ads.
    expect(enviosAds(pedidos)).toEqual([]);
  });

  // Formulários: um IP por envio, porque o limite de envios conta por IP.

  async function limparPaciente(whatsapp: string) {
    const db = serviceClient();
    const { data } = await db.from("patients").select("id").eq("whatsapp", whatsapp);
    const ids = (data ?? []).map((p) => p.id);
    if (ids.length) {
      await db.from("appointments").delete().in("patient_id", ids);
      await db.from("patients").delete().in("id", ids);
    }
  }

  /** Agenda a adaptação (só presencial) pela agenda, com os dados dados. */
  async function agendar(page: Page, caminho: string, dados: Dados) {
    await page.setExtraHTTPHeaders({ "x-forwarded-for": testIp() });
    await page.goto(caminho);
    await aceitarTodos(page);
    await page.getByRole("button", { name: "Continuar" }).click();
    const dias = page.getByRole("group", { name: "Dias com horário livre" }).getByRole("button");
    await expect(dias.first()).toBeVisible();
    await dias.last().click();
    await page
      .getByRole("group", { name: /^Horários de / })
      .getByRole("button")
      .last()
      .click();
    await page.getByRole("button", { name: "Continuar" }).click();
    await page.getByRole("textbox", { name: "Nome" }).fill(dados.nome);
    await page.getByRole("textbox", { name: "WhatsApp" }).fill(dados.whatsapp);
    await page.getByRole("textbox", { name: "E-mail" }).fill(dados.email);
    await page.getByRole("checkbox", { name: "Li e aceito a Política de privacidade" }).check();
    await page.getByRole("button", { name: "Confirmar agendamento" }).click();
    await expect(
      page.getByRole("heading", { level: 2, name: "Agendamento confirmado" }),
    ).toBeVisible();
  }

  async function pedirAparelho(page: Page, caminho: string, dados: Dados) {
    await page.setExtraHTTPHeaders({ "x-forwarded-for": testIp() });
    await page.goto(caminho);
    await aceitarTodos(page);
    const form = page.locator('[data-lead="formulario"]');
    await form.getByLabel("Nome").fill(dados.nome);
    await form.getByLabel("WhatsApp").fill(dados.whatsapp);
    await form.getByRole("checkbox").check();
    await form.getByRole("button", { name: "Quero conhecer este aparelho" }).click();
    await expect(page.locator('[data-lead="confirmado"]')).toBeVisible();
  }

  type Dados = { nome: string; whatsapp: string; email: string };
  const novosDados = (): Dados => {
    const whatsapp = testWhatsapp();
    return { nome: "Rosângela Medição", whatsapp, email: `medicao.${whatsapp}@teste.local` };
  };

  test("a booking with utm source sends the conversion with its parameters", async ({ page }) => {
    const pedidos = await interceptarFerramentas(page);
    const dados = novosDados();
    try {
      await agendar(
        page,
        "/agendar?tipo=adaptacao&modelo=beltone-serene&utm_source=meta&utm_campaign=lancamento",
        dados,
      );
      const comum = {
        "ep.path": "/agendar",
        "ep.tipo": "adaptacao",
        "ep.model": "beltone-serene",
        "ep.utm_source": "meta",
        "ep.utm_campaign": "lancamento",
      };
      await expect
        .poll(() => enviosGa4(pedidos).filter((e) => e.en !== "page_view"))
        .toEqual([
          { en: "booking_completed", tid: GA4, ...comum },
          { en: "form_submitted", tid: GA4, "ep.form": "agendamento", ...comum },
        ]);
      // Ao Meta só o evento: nem tipo, nem modelo, nem UTMs (dado de saúde).
      await expect
        .poll(() => enviosMeta(pedidos).filter((e) => e.ev !== "PageView"))
        .toEqual([
          { id: "000000000000000", ev: "Schedule" },
          { id: "000000000000000", ev: "FormSubmitted" },
        ]);
      // O agendamento tem rótulo de conversão no build de teste; o formulário, não.
      expect(enviosAds(pedidos)).toEqual([
        { en: "conversion", send_to: "AW-000000000/rotuloTesteAgenda" },
      ]);
    } finally {
      await limparPaciente(dados.whatsapp);
    }
  });

  test("a lead sends the conversion with its parameters", async ({ page }) => {
    const pedidos = await interceptarFerramentas(page);
    const dados = novosDados();
    try {
      await pedirAparelho(page, "/aparelhos-auditivos/beltone-serene?utm_source=google", dados);
      const comum = {
        "ep.path": "/aparelhos-auditivos/beltone-serene",
        // O slug, como no agendamento.
        "ep.model": "beltone-serene",
        "ep.utm_source": "google",
      };
      await expect
        .poll(() => enviosGa4(pedidos).filter((e) => e.en !== "page_view"))
        .toEqual([
          { en: "hearing_aid_lead", tid: GA4, ...comum },
          { en: "form_submitted", tid: GA4, "ep.form": "aparelho", ...comum },
        ]);
      await expect
        .poll(() =>
          enviosMeta(pedidos)
            .filter((e) => e.ev !== "PageView")
            .map((e) => e.ev),
        )
        .toEqual(["Lead", "FormSubmitted"]);
      // Ao Meta só o evento, sem modelo nem UTMs.
      expect(enviosMeta(pedidos).find((e) => e.ev === "Lead")).toEqual({
        id: "000000000000000",
        ev: "Lead",
      });
      // Sem rótulo para o pedido de aparelho no build de teste: nada ao Google Ads.
      expect(enviosAds(pedidos)).toEqual([]);
    } finally {
      await deleteLeads([dados.whatsapp]);
    }
  });

  test("no request carries the name phone or email typed in the forms", async ({ page }) => {
    const pedidos = await interceptarFerramentas(page);
    const agenda = novosDados();
    const lead = novosDados();
    try {
      await agendar(page, "/agendar?tipo=adaptacao&utm_source=meta", agenda);
      await page.evaluate(() => localStorage.clear());
      await pedirAparelho(page, "/aparelhos-auditivos/beltone-serene", lead);
      await expect.poll(() => enviosMeta(pedidos).filter((e) => e.ev === "Lead").length).toBe(1);
      expect(enviosGa4(pedidos).map((e) => e.en)).toEqual(
        expect.arrayContaining(["booking_completed", "hearing_aid_lead", "form_submitted"]),
      );

      const tudo = pedidos.map((p) => decodeURIComponent(p.url.href)).join("\n");
      for (const d of [agenda, lead]) {
        for (const proibido of [
          d.nome,
          "Rosângela",
          d.whatsapp,
          d.whatsapp.slice(2),
          d.email,
          d.email.split("@")[0]!,
        ]) {
          expect(tudo, proibido).not.toContain(proibido);
        }
      }
    } finally {
      await limparPaciente(agenda.whatsapp);
      await deleteLeads([lead.whatsapp]);
    }
  });

  test("a blocked tool script leaves the page working", async ({ page }) => {
    const erros: string[] = [];
    page.on("pageerror", (e) => erros.push(e.message));
    const pedidos = await interceptarFerramentas(page, { scripts: "bloquear" });
    await page.goto("/contato");
    await aceitarTodos(page);
    // Os scripts foram pedidos e barrados.
    await expect.poll(() => scriptsGoogle(pedidos).length).toBe(1);
    await expect.poll(() => scriptsMeta(pedidos).length).toBe(1);

    // A página segue: navega, registra o clique no dataLayer e não mostra erro.
    await irPeloMenu(page, "A clínica", "/a-clinica");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await semSairDaPagina(page);
    await page.locator("[data-whatsapp]").filter({ visible: true }).click();
    expect(
      await page.evaluate(() =>
        ((window as unknown as { dataLayer?: unknown[] }).dataLayer ?? []).some(
          (x) => (x as { event?: string }).event === "whatsapp_click",
        ),
      ),
    ).toBe(true);
    expect(enviosGa4(pedidos)).toEqual([]);
    expect(enviosMeta(pedidos)).toEqual([]);
    expect(erros).toEqual([]);
  });

  test("a booking link loads no tool and no request carries its token", async ({ page }) => {
    const pedidos = await interceptarFerramentas(page);
    const todos: { url: string; corpo: string }[] = [];
    page.on("request", (r) => todos.push({ url: r.url(), corpo: r.postData() ?? "" }));
    const whatsapp = testWhatsapp();
    const resposta = await page.request.get("/api/horarios?tipo=avaliacao-auditiva");
    const dias = ((await resposta.json()) as { days: { times: string[] }[] }).days;
    const limite = Date.now() + 26 * 3600_000;
    const { rescheduleToken: token } = await bookWithLinks({
      typeSlug: "avaliacao-auditiva",
      modality: "presencial",
      instantes: dias.flatMap((d) => d.times).filter((t) => new Date(t).getTime() > limite),
      whatsapp,
      name: "Fulana Medição",
      email: "medicao.link@teste.local",
    });
    try {
      await page.goto(`/agendamento/${token}?utm_source=email`);
      await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
      // "Aceitar todos" no próprio link: nada carrega ali.
      await aceitarTodos(page);
      await semSairDaPagina(page);
      await page.locator("[data-whatsapp]").filter({ visible: true }).click();
      await page.reload();
      await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
      await page.waitForLoadState("networkidle");
      await page.waitForTimeout(500);

      // Nenhum pedido ao Google nem ao Meta, nenhum script, nenhuma função das ferramentas.
      expect(dasFerramentas(pedidos)).toEqual([]);
      expect(
        await page.evaluate(() => {
          const w = window as unknown as Record<string, unknown>;
          return [typeof w.gtag, typeof w.fbq];
        }),
      ).toEqual(["undefined", "undefined"]);
      expect(
        await page.evaluate(() =>
          JSON.stringify((window as unknown as { dataLayer?: unknown[] }).dataLayer ?? []),
        ),
      ).not.toContain(token);
      expect(await cookiesDasFerramentas(page)).toEqual([]);
      // Nenhum pedido fora do próprio site leva o token, nem no endereço nem no corpo.
      const daqui = new URL(page.url()).origin;
      const fora = todos.filter((r) => !r.url.startsWith(daqui));
      for (const r of fora) {
        expect(decodeURIComponent(r.url), r.url).not.toContain(token);
        expect(r.corpo, r.url).not.toContain(token);
      }

      // Com a mesma escolha, fora do link as ferramentas carregam: o teste não é vazio.
      await page.goto("/contato");
      await expect.poll(() => enviosGa4(pedidos).length).toBeGreaterThan(0);
      for (const p of pedidos) expect(decodeURIComponent(p.url.href)).not.toContain(token);
    } finally {
      await limparPaciente(whatsapp);
    }
  });
});
