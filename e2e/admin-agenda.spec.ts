import { expect, type Page, test } from "@playwright/test";
import { createClient } from "@supabase/supabase-js";
import type { Database } from "../src/lib/supabase/types";
import { formatTime } from "../src/lib/booking/timezone";
import { type ContaDeTeste, cookieDoPrazo } from "./admin";
import { larguraExtra, medir, violacoes } from "./medidas";
import {
  abrirPainel,
  type AgendamentoDeTeste,
  apagarContas,
  apagarPacientes,
  criarAgendamento,
  dataLocal,
  horariosDoSite,
  statusNoBanco,
  TIPO,
} from "./agenda-admin";
import { bookWithLinks, env, testWhatsapp } from "./db";
import { apagarBuscas, buscar, esperar, ler, testEmail, testWord } from "./mailpit";

/**
 * A agenda do painel no navegador (E8, AL-01 e AL-02), com contas e agendamentos criados em
 * cada teste. Um de cada vez, na ordem: os filtros contam linhas que outro teste daqui mudaria.
 */
test.describe.configure({ mode: "default" });

const FOTO = ".specs/features/e08-admin-agenda/captures/admin-agenda.running.png";
const MUDOU = "Este agendamento mudou enquanto você olhava. Confira o status atual.";

const contas: ContaDeTeste[] = [];
const whatsapps: string[] = [];
const emails: string[] = [];

test.afterEach(async () => {
  await apagarPacientes(whatsapps.splice(0));
  await apagarContas(contas.splice(0));
  await apagarBuscas(emails.splice(0).map((e) => `to:${e}`));
});

async function agendamento(opts: Parameters<typeof criarAgendamento>[0]) {
  const criado = await criarAgendamento({ nome: `Paciente ${testWord()}`, ...opts });
  whatsapps.push(criado.whatsapp);
  if (criado.email) emails.push(criado.email);
  return criado;
}

const lista = (page: Page) => page.getByRole("list", { name: "Agendamentos" });
const linha = (page: Page, a: AgendamentoDeTeste) =>
  lista(page).getByRole("link", { name: new RegExp(a.nome) });
const painel = (page: Page) => page.getByRole("region", { name: "Atendimento selecionado" });
const seletor = (page: Page) => painel(page).getByLabel("Alterar status");
const filtro = (page: Page, grupo: "Período" | "Status", nome: string) =>
  page.getByRole("navigation", { name: grupo }).getByRole("link", { name: nome, exact: true });

async function mudarPara(page: Page, rotulo: string) {
  await seletor(page).selectOption({ label: rotulo });
  await painel(page).getByRole("button", { name: "Salvar status" }).click();
}

/** Os nomes dados, na ordem em que aparecem em todas as páginas da lista. */
async function ordemNaLista(page: Page, agendamentos: AgendamentoDeTeste[]) {
  const vistos: string[] = [];
  for (;;) {
    vistos.push(...(await lista(page).getByRole("listitem").allInnerTexts()));
    const proximos = page.getByRole("link", { name: "Próximos", exact: true });
    if (!(await proximos.isVisible())) break;
    const url = page.url();
    await proximos.click();
    await expect(page).not.toHaveURL(url);
    await expect(page.getByRole("link", { name: "Anteriores", exact: true })).toBeVisible();
  }
  return vistos.flatMap((t) => agendamentos.find((a) => t.includes(a.nome))?.nome ?? []);
}

test.describe("admin agenda", () => {
  test("lists from today on in order of start", async ({ browser }) => {
    const ontem = await agendamento({ dias: -1 });
    const depois = await agendamento({ dias: 5, nome: "José Ramos", status: "pendente" });
    const hoje = await agendamento({ dias: 0, nome: "Maria Alves", status: "confirmado" });
    const amanha = await agendamento({
      dias: 1,
      nome: "Roberto Souza",
      status: "confirmado",
      modalidade: "teleconsulta",
    });
    const { page, contexto } = await abrirPainel(browser, { contas });
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Agenda");
    await expect(page.getByRole("link", { name: "Bloquear horário" })).toBeVisible();
    await expect(page.locator("[data-menu-lateral] [data-disponibilidade]")).toBeVisible();
    expect(await ordemNaLista(page, [ontem, depois, hoje, amanha])).toEqual([
      hoje.nome,
      amanha.nome,
      depois.nome,
    ]);

    await page.goto(`/admin/agenda?ag=${hoje.id}`);
    await expect(painel(page)).toBeVisible();
    await page.evaluate(() => document.fonts.ready);
    await page.mouse.move(1439, 999);
    await page.screenshot({ path: FOTO });
    await contexto.close();
  });

  test("a row shows the time in campo grande and every field", async ({ browser }) => {
    const a = await agendamento({
      dias: 2,
      modalidade: "teleconsulta",
      modelo: "beltone-serene",
      origem: "agendar",
    });
    const { page, contexto } = await abrirPainel(browser, { contas });
    const [, mes, dia] = dataLocal(2).split("-");
    for (const texto of [
      `${dia}/${mes} · ${formatTime(a.inicio)}`,
      "Teleconsulta",
      "Pendente",
      "Modelo de interesse: ",
      "Serene",
      "Origem: Página de agendamento",
    ])
      await expect(linha(page, a)).toContainText(texto);
    await contexto.close();
  });

  test("each period lists only its appointments", async ({ browser }) => {
    const dias = { velho: -9, ontem: -1, hoje: 0, seis: 6, sete: 7, vinteNove: 29, trinta: 30 };
    const a = {} as Record<keyof typeof dias, AgendamentoDeTeste>;
    for (const nome of Object.keys(dias) as (keyof typeof dias)[])
      a[nome] = await agendamento({ dias: dias[nome] });
    const todos = Object.values(a);
    const { page, contexto } = await abrirPainel(browser, { contas });
    for (const [periodo, esperados] of [
      ["Hoje", [a.hoje]],
      ["Próximos 7 dias", [a.hoje, a.seis]],
      ["Próximos 30 dias", [a.hoje, a.seis, a.sete, a.vinteNove]],
      ["Passados", [a.ontem, a.velho]],
      ["A partir de hoje", [a.hoje, a.seis, a.sete, a.vinteNove, a.trinta]],
    ] as const) {
      await filtro(page, "Período", periodo).click();
      await expect(filtro(page, "Período", periodo)).toHaveAttribute("aria-current", "true");
      expect(await ordemNaLista(page, todos), periodo).toEqual(esperados.map((e) => e.nome));
    }
    await contexto.close();
  });

  test("the status filter keeps the period", async ({ browser }) => {
    const sim = await agendamento({ dias: 0, status: "faltou" });
    const outroStatus = await agendamento({ dias: 0, status: "confirmado" });
    const outroPeriodo = await agendamento({ dias: -3, status: "faltou" });
    const { page, contexto } = await abrirPainel(browser, { contas });
    await filtro(page, "Período", "Hoje").click();
    await expect(page).toHaveURL(/periodo=hoje$/);
    await filtro(page, "Status", "Faltou").click();
    await expect(page).toHaveURL(/periodo=hoje&status=faltou$/);
    await expect(linha(page, outroStatus)).toHaveCount(0);
    expect(await ordemNaLista(page, [sim, outroStatus, outroPeriodo])).toEqual([sim.nome]);
    await contexto.close();
  });

  test("51 appointments take two pages", async ({ browser }) => {
    for (let i = 0; i < 51; i += 17)
      await Promise.all(
        Array.from({ length: 17 }, (_, k) => agendamento({ dias: -30 - i - k, status: "faltou" })),
      );
    const { page, contexto } = await abrirPainel(browser, { contas });
    await page.goto("/admin/agenda?periodo=passados&status=faltou");
    await expect(lista(page).getByRole("listitem")).toHaveCount(50);
    await expect(page.getByRole("link", { name: "Anteriores", exact: true })).toHaveCount(0);
    await page.getByRole("link", { name: "Próximos", exact: true }).click();
    await expect(lista(page).getByRole("listitem")).toHaveCount(1);
    await expect(page.getByRole("link", { name: "Próximos", exact: true })).toHaveCount(0);
    await page.getByRole("link", { name: "Anteriores", exact: true }).click();
    await expect(lista(page).getByRole("listitem")).toHaveCount(50);

    // O único da segunda página muda de status: a tela volta à última página que existe.
    await page.getByRole("link", { name: "Próximos", exact: true }).click();
    await expect(lista(page).getByRole("listitem")).toHaveCount(1);
    await lista(page).getByRole("link").click();
    await mudarPara(page, "Realizado");
    await expect(page.getByText("Status atualizado.")).toBeVisible();
    await expect(lista(page).getByRole("listitem")).toHaveCount(50);
    await contexto.close();
  });

  test("an empty period shows the empty message", async ({ browser }) => {
    const { page, contexto } = await abrirPainel(browser, { contas });
    await page.goto("/admin/agenda?periodo=hoje&status=faltou");
    await expect(page.getByText("Nenhum agendamento neste período.")).toBeVisible();
    await contexto.close();
  });

  test("choosing a row opens the panel", async ({ browser }) => {
    const a = await agendamento({ dias: 3 });
    const { page, contexto } = await abrirPainel(browser, { contas });
    await expect(painel(page)).toHaveCount(0);
    await filtro(page, "Período", "Próximos 7 dias").click();
    await expect(page).toHaveURL(/periodo=7-dias$/);
    await linha(page, a).click();
    await expect(painel(page)).toContainText(a.nome);
    for (const texto of ["Quando", "WhatsApp", "Status", "Alterar status"])
      await expect(painel(page).getByText(texto, { exact: true }).first()).toBeVisible();
    await expect(
      painel(page).getByText(
        "Sem dados clínicos no sistema. Lembrete por e-mail enviado 24 h antes.",
      ),
    ).toBeVisible();
    await expect(filtro(page, "Período", "Próximos 7 dias")).toHaveAttribute(
      "aria-current",
      "true",
    );
    // Em 1440 px, ao lado da lista.
    const caixaLista = (await lista(page).boundingBox())!;
    const caixaPainel = (await painel(page).boundingBox())!;
    expect(caixaPainel.x).toBeGreaterThan(caixaLista.x + caixaLista.width);
    await contexto.close();
  });

  test("whatsapp opens the conversation in a new tab", async ({ browser }) => {
    const a = await agendamento({ dias: 3 });
    const { page, contexto } = await abrirPainel(browser, { contas });
    await contexto.route("https://wa.me/**", (rota) => rota.fulfill({ body: "conversa" }));
    await page.goto(`/admin/agenda?ag=${a.id}`);
    const [aba] = await Promise.all([
      page.waitForEvent("popup"),
      painel(page).getByRole("link", { name: "WhatsApp" }).click(),
    ]);
    await expect(aba).toHaveURL(`https://wa.me/55${a.whatsapp}`);
    await expect(painel(page)).toBeVisible();
    await contexto.close();
  });

  test("the visible text never has the full number", async ({ browser }) => {
    const a = await agendamento({ dias: 3 });
    const { page, contexto } = await abrirPainel(browser, { contas });
    await page.goto(`/admin/agenda?ag=${a.id}`);
    await expect(painel(page).getByText("(67) 9 ····-····")).toBeVisible();
    const digitos = (await page.locator("body").innerText()).replace(/\D/g, "");
    expect(digitos).not.toContain(a.whatsapp.slice(3));
    await contexto.close();
  });

  test("the panel offers only the valid changes", async ({ browser }) => {
    const { page, contexto } = await abrirPainel(browser, { contas });
    for (const [status, opcoes] of [
      ["pendente", ["Pendente", "Confirmado", "Cancelado"]],
      ["confirmado", ["Confirmado", "Realizado", "Faltou", "Cancelado"]],
      ["realizado", ["Realizado", "Faltou"]],
      ["faltou", ["Faltou", "Realizado"]],
      ["cancelado", ["Cancelado"]],
    ] as const) {
      const a = await agendamento({ dias: -2, status });
      await page.goto(`/admin/agenda?ag=${a.id}`);
      await expect(seletor(page).locator("option"), status).toHaveText([...opcoes]);
    }
    await expect(seletor(page)).toBeDisabled();
    await expect(painel(page).getByRole("button", { name: "Salvar status" })).toHaveCount(0);
    await contexto.close();
  });

  test("a future appointment cannot be realizado or faltou", async ({ browser }) => {
    const a = await agendamento({ dias: 3, status: "confirmado" });
    const { page, contexto } = await abrirPainel(browser, { contas });
    await page.goto(`/admin/agenda?ag=${a.id}`);
    await expect(seletor(page).locator("option")).toHaveText(["Confirmado", "Cancelado"]);
    await contexto.close();
  });

  test("a saved status shows in the panel and in the list", async ({ browser }) => {
    const a = await agendamento({ dias: 0 });
    const { page, contexto } = await abrirPainel(browser, { contas });
    await linha(page, a).click();
    for (const novo of ["Confirmado", "Realizado", "Faltou", "Realizado"]) {
      await mudarPara(page, novo);
      await expect(painel(page).getByRole("definition").nth(2)).toHaveText(novo);
      await expect(page.getByText("Status atualizado.")).toBeVisible();
      await expect(linha(page, a)).toContainText(novo);
      expect(await statusNoBanco(a.id)).toBe(novo.toLowerCase());
    }
    await contexto.close();
  });

  test("voltar keeps the appointment", async ({ browser }) => {
    const a = await agendamento({ dias: 3, status: "confirmado", email: testEmail() });
    const { page, contexto } = await abrirPainel(browser, { contas });
    await page.goto(`/admin/agenda?ag=${a.id}`);
    await mudarPara(page, "Cancelado");
    const [ano, mes, dia] = dataLocal(3).split("-");
    await expect(
      painel(page).getByText(
        `Cancelar o atendimento de ${a.nome} em ${dia}/${mes}/${ano} às ${formatTime(a.inicio)}? O paciente recebe um e-mail avisando.`,
      ),
    ).toBeVisible();
    expect(await statusNoBanco(a.id)).toBe("confirmado");
    await painel(page).getByRole("link", { name: "Voltar", exact: true }).click();
    await expect(seletor(page)).toHaveValue("confirmado");
    expect(await statusNoBanco(a.id)).toBe("confirmado");
    expect(await buscar(`to:${a.email}`)).toEqual([]);
    await contexto.close();
  });

  test("cancelling sends the patient one email and the clinic none", async ({ browser }) => {
    const a = await agendamento({ dias: 3, status: "confirmado", email: testEmail() });
    const { page, contexto } = await abrirPainel(browser, { contas });
    await page.goto(`/admin/agenda?ag=${a.id}`);
    await mudarPara(page, "Cancelado");
    await painel(page).getByRole("button", { name: "Cancelar atendimento" }).click();
    await expect(
      page.getByText("Atendimento cancelado. Avisamos o paciente por e-mail."),
    ).toBeVisible();
    expect(await statusNoBanco(a.id)).toBe("cancelado");
    const [mensagem] = await esperar(`to:${a.email}`, 1);
    expect(mensagem.Subject).toContain("Agendamento cancelado");
    expect((await ler(mensagem.ID)).Text).toContain("Seu agendamento foi cancelado.");
    // Nenhum outro e-mail fala deste paciente: o aviso à clínica leva o nome dele.
    const palavra = a.nome.split(" ")[1];
    expect((await buscar(palavra)).filter((m) => m.ID !== mensagem.ID)).toEqual([]);
    await contexto.close();
  });

  test("a cancelled time is offered again on the site", async ({ browser }) => {
    const { page, contexto } = await abrirPainel(browser, { contas });
    const limite = Date.now() + 26 * 60 * 60_000;
    const livres = [...(await horariosDoSite(page)).values()]
      .flat()
      .filter((t) => new Date(t).getTime() > limite);
    const whatsapp = testWhatsapp();
    whatsapps.push(whatsapp);
    const marcado = await bookWithLinks({
      typeSlug: TIPO,
      modality: "presencial",
      instantes: livres.slice(-40),
      whatsapp,
      email: "agenda@teste.local",
    });
    const oferecidos = async () => [...(await horariosDoSite(page)).values()].flat();
    expect(await oferecidos()).not.toContain(marcado.startsAt);
    await page.goto(`/admin/agenda?ag=${marcado.appointmentId}`);
    await mudarPara(page, "Cancelado");
    await painel(page).getByRole("button", { name: "Cancelar atendimento" }).click();
    await expect(page.getByText(/^Atendimento cancelado\./)).toBeVisible();
    expect(await oferecidos()).toContain(marcado.startsAt);
    await contexto.close();
  });

  test("a change made in another window is refused", async ({ browser }) => {
    const a = await agendamento({ dias: 3 });
    const { page, contexto } = await abrirPainel(browser, { contas });
    await page.goto(`/admin/agenda?ag=${a.id}`);
    const outra = await contexto.newPage();
    await outra.goto(`/admin/agenda?ag=${a.id}`);
    await mudarPara(outra, "Confirmado");
    await expect(outra.getByText("Status atualizado.")).toBeVisible();

    await mudarPara(page, "Confirmado");
    await expect(page.getByText(MUDOU)).toBeVisible();
    await expect(painel(page).getByRole("definition").nth(2)).toHaveText("Confirmado");
    expect(await statusNoBanco(a.id)).toBe("confirmado");
    await contexto.close();
  });

  test("the audit log has the person and both statuses", async ({ browser }) => {
    const a = await agendamento({ dias: 3 });
    const { page, conta, contexto } = await abrirPainel(browser, { contas });
    await page.goto(`/admin/agenda?ag=${a.id}`);
    await mudarPara(page, "Confirmado");
    await expect(page.getByText("Status atualizado.")).toBeVisible();
    // O registro só abre para o admin: lê com a conta do teste.
    const db = createClient<Database>(
      env("NEXT_PUBLIC_SUPABASE_URL"),
      env("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY"),
      { auth: { persistSession: false, autoRefreshToken: false } },
    );
    const sessao = await db.auth.signInWithPassword({ email: conta.email, password: conta.senha });
    expect(sessao.error).toBeNull();
    const { data, error } = await db
      .from("audit_log")
      .select("actor_id, diff")
      .eq("entity", "appointments")
      .eq("entity_id", a.id)
      .eq("action", "update");
    expect(error).toBeNull();
    expect(data).toEqual([
      {
        actor_id: conta.id,
        diff: { columns: ["status"], status: { before: "pendente", after: "confirmado" } },
      },
    ]);
    await contexto.close();
  });

  test("a missing appointment shows not found and the list", async ({ browser }) => {
    const a = await agendamento({ dias: 0 });
    const { page, contexto } = await abrirPainel(browser, { contas });
    await page.goto("/admin/agenda?ag=00000000-0000-4000-8000-000000000000&periodo=hoje");
    await expect(page.getByText("Agendamento não encontrado.")).toBeVisible();
    await expect(linha(page, a)).toBeVisible();
    await expect(painel(page)).toHaveCount(0);
    await contexto.close();
  });

  test("below 1024 px the panel sits under the list without side scroll", async ({ browser }) => {
    const a = await agendamento({ dias: 0 });
    const { page, contexto } = await abrirPainel(browser, { contas });
    for (const width of [360, 390, 768, 1023, 1024, 1280, 1440]) {
      await page.setViewportSize({ width, height: 844 });
      await page.goto(`/admin/agenda?periodo=hoje&ag=${a.id}`);
      const caixaLista = (await lista(page).boundingBox())!;
      const caixaPainel = (await painel(page).boundingBox())!;
      const voltar = painel(page).getByRole("link", { name: "Voltar para a lista" });
      if (width < 1024) {
        expect(caixaPainel.y, `${width} px`).toBeGreaterThan(caixaLista.y + caixaLista.height);
        await expect(voltar).toBeVisible();
      } else {
        expect(caixaPainel.x, `${width} px`).toBeGreaterThan(caixaLista.x + caixaLista.width);
        await expect(voltar).toBeHidden();
      }
      expect(await larguraExtra(page), `${width} px`).toBeLessThanOrEqual(0);
    }
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/admin/agenda?periodo=hoje");
    await linha(page, a).click();
    // Escolher a linha leva a tela até o painel; "Voltar para a lista" traz de volta.
    await expect(painel(page).getByRole("heading", { level: 2 })).toBeInViewport();
    await painel(page).getByRole("link", { name: "Voltar para a lista" }).click();
    await expect(painel(page)).toHaveCount(0);
    await expect(filtro(page, "Período", "Hoje")).toHaveAttribute("aria-current", "true");
    await contexto.close();
  });

  test("an expired session saves nothing and goes to the login", async ({ browser }) => {
    const a = await agendamento({ dias: 3 });
    const { page, contexto } = await abrirPainel(browser, { contas });
    await page.goto(`/admin/agenda?ag=${a.id}`);
    await seletor(page).selectOption("confirmado");
    // As pré-buscas dos links renovam o cookie: só depois delas, última atividade há 2 horas
    // e 1 minuto, com o formulário aberto.
    await page.waitForLoadState("networkidle");
    const agora = Date.now();
    const cookie = (await contexto.cookies()).find((c) => c.name === "admin_sessao")!;
    await contexto.addCookies([
      { ...cookie, value: cookieDoPrazo(agora - 3 * 3_600_000, agora - 121 * 60_000) },
    ]);
    await painel(page).getByRole("button", { name: "Salvar status" }).click();
    await expect(page).toHaveURL(/\/admin\/login\?/);
    const url = new URL(page.url());
    expect(url.searchParams.get("voltar")).toBe(`/admin/agenda?ag=${a.id}`);
    expect(url.searchParams.get("motivo")).toBe("expirou");
    expect(await statusNoBanco(a.id)).toBe("pendente");
    await contexto.close();
  });

  test("the list filters and status work without javascript", async ({ browser }) => {
    const a = await agendamento({ dias: 0, email: testEmail() });
    const outro = await agendamento({ dias: 2 });
    const { page, contexto } = await abrirPainel(browser, { contas, semJs: true });
    await filtro(page, "Período", "Hoje").click();
    await filtro(page, "Status", "Pendente").click();
    await expect(linha(page, a)).toBeVisible();
    await expect(linha(page, outro)).toHaveCount(0);
    await linha(page, a).click();
    await mudarPara(page, "Confirmado");
    await expect(page.getByText("Status atualizado.")).toBeVisible();
    expect(await statusNoBanco(a.id)).toBe("confirmado");
    await mudarPara(page, "Cancelado");
    await painel(page).getByRole("button", { name: "Cancelar atendimento" }).click();
    await expect(page.getByText(/^Atendimento cancelado\./)).toBeVisible();
    expect(await statusNoBanco(a.id)).toBe("cancelado");
    await esperar(`to:${a.email}`, 1);
    await contexto.close();
  });

  test("has no axe violations 44 px targets and 18 px text", async ({ browser }) => {
    const a = await agendamento({ dias: 0, status: "confirmado", modelo: "beltone-serene" });
    const { page, contexto } = await abrirPainel(browser, { contas });
    for (const width of [1440, 390]) {
      await page.setViewportSize({ width, height: 1000 });
      for (const caminho of [
        "/admin/agenda",
        `/admin/agenda?ag=${a.id}`,
        `/admin/agenda?ag=${a.id}&aviso=confirmar`,
        `/admin/agenda?ag=${a.id}&aviso=mudou`,
        "/admin/agenda?fora=1",
      ]) {
        await page.goto(caminho);
        await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
        expect(await medir(page), `${caminho} ${width}`).toEqual({ alvos: [], textos: [] });
        expect((await violacoes(page)).violations, `${caminho} ${width}`).toEqual([]);
      }
    }
    await contexto.close();
  });
});
