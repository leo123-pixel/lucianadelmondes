import AxeBuilder from "@axe-core/playwright";
import { type Browser, type BrowserContext, expect, type Page, test } from "@playwright/test";
import {
  addDays,
  formatDayChip,
  formatTime,
  localDate,
  localToUtc,
} from "../src/lib/booking/timezone";
import { apagarContas, type ContaDeTeste, cookieDoPrazo, criarConta, entrar } from "./admin";
import { bookWithLinks, modelBySlug, serviceClient, testWhatsapp } from "./db";
import { apagarBuscas, esperar, ler, testEmail, testWord } from "./mailpit";

/**
 * A Agenda do painel no navegador (AL-01 e AL-02), com o banco local e o Mailpit. Cada teste
 * cria a sua conta e os seus pacientes (com uma palavra sorteada no nome) e apaga tudo no
 * fim. Os agendamentos de teste ficam de madrugada (00:00 a 07:45 em Campo Grande), fora das
 * faixas de atendimento: não tiram horários que os testes do `/agendar` conferem em paralelo.
 * Só o teste do horário que volta ao site agenda dentro das faixas, pelo `book_appointment`.
 */

const TIPO = "avaliacao-auditiva";
const TIPO_NOME = "Avaliação auditiva";
const JANELA = { width: 1440, height: 1000 };
const FOTO = ".specs/features/e08-admin-agenda/captures/admin-agenda.running.png";
const PAGINAS = ["/admin/agenda", "/admin/agenda/disponibilidade", "/admin/agenda/bloqueios"];

type Status = "pendente" | "confirmado" | "realizado" | "faltou" | "cancelado";

type Paciente = { id: string; nome: string; palavra: string; whatsapp: string; email: string };

const contas: ContaDeTeste[] = [];
const pacientes: string[] = [];
const buscas: string[] = [];

test.afterEach(async () => {
  const db = serviceClient();
  const ids = pacientes.splice(0);
  if (ids.length) {
    await db.from("appointments").delete().in("patient_id", ids);
    await db.from("patients").delete().in("id", ids);
  }
  await apagarBuscas(buscas.splice(0));
  await apagarContas(contas.splice(0));
});

async function tipoId() {
  const { data, error } = await serviceClient()
    .from("appointment_types")
    .select("id")
    .eq("slug", TIPO)
    .single();
  if (error) throw error;
  return data.id;
}

async function novoPaciente(opts: { semEmail?: boolean } = {}): Promise<Paciente> {
  const palavra = testWord();
  const nome = `Maria ${palavra} Souza`;
  const whatsapp = testWhatsapp();
  const email = testEmail("agenda");
  const { data, error } = await serviceClient()
    .from("patients")
    .insert({
      name: nome,
      whatsapp,
      email: opts.semEmail ? null : email,
      consent_at: new Date().toISOString(),
      consent_version: "e2e",
    })
    .select("id")
    .single();
  if (error) throw error;
  pacientes.push(data.id);
  return { id: data.id, nome, palavra, whatsapp, email };
}

const hoje = () => localDate(new Date());

/**
 * Um agendamento gravado pelo service role no dia dado (dias a partir de hoje em Campo
 * Grande), de madrugada. Se o horário já está ocupado (outro teste em paralelo), tenta outro.
 */
async function inserir(
  paciente: Paciente,
  opts: {
    dia: number;
    status?: Status;
    modalidade?: "presencial" | "teleconsulta";
    modelo?: string | null;
    origem?: string | null;
    hora?: string;
  },
) {
  const db = serviceClient();
  const tipo = await tipoId();
  const data = addDays(hoje(), opts.dia);
  for (let tentativa = 0; tentativa < 40; tentativa++) {
    const hora =
      tentativa === 0 && opts.hora
        ? opts.hora
        : `${String(Math.floor(Math.random() * 8)).padStart(2, "0")}:${["00", "15", "30", "45"][Math.floor(Math.random() * 4)]}`;
    const inicio = localToUtc(data, hora);
    const { data: linha, error } = await db
      .from("appointments")
      .insert({
        patient_id: paciente.id,
        type_id: tipo,
        modality: opts.modalidade ?? "presencial",
        starts_at: inicio.toISOString(),
        ends_at: new Date(inicio.getTime() + 15 * 60_000).toISOString(),
        status: opts.status ?? "pendente",
        interest_model_id: opts.modelo ?? null,
        source: opts.origem ?? null,
      })
      .select("id, starts_at")
      .single();
    if (!error) return { id: linha.id, startsAt: new Date(linha.starts_at).toISOString() };
    if (error.code !== "23P01") throw error;
  }
  throw new Error("nenhum horário livre de madrugada");
}

async function statusNoBanco(id: string) {
  const { data, error } = await serviceClient()
    .from("appointments")
    .select("status")
    .eq("id", id)
    .single();
  if (error) throw error;
  return data.status;
}

/**
 * Um bloqueio de madrugada daqui a 27 dias, fora das faixas de atendimento: aparece na lista
 * de bloqueios sem tirar horários que os testes do `/agendar` conferem em paralelo.
 */
async function bloqueioDeMadrugada(motivo: string) {
  const dia = addDays(hoje(), 27);
  const { data, error } = await serviceClient()
    .from("blocks")
    .insert({
      starts_at: localToUtc(dia, "01:00").toISOString(),
      ends_at: localToUtc(dia, "02:00").toISOString(),
      reason: motivo,
    })
    .select("id")
    .single();
  if (error) throw error;
  return data.id;
}

/** "Sáb 19/12 · 06:00", como a lista e o painel escrevem. */
function quando(inicio: string) {
  const data = localDate(new Date(inicio));
  const semana = formatDayChip(data).weekday.toLowerCase();
  const [, mes, dia] = data.split("-");
  return `${semana.charAt(0).toUpperCase()}${semana.slice(1)} ${dia}/${mes} · ${formatTime(inicio)}`;
}

/** Uma janela já dentro do painel com uma conta nova. */
async function painel(browser: Browser, opts: { javaScriptEnabled?: boolean } = {}) {
  const conta = await criarConta({ nome: "Luciana Agenda" });
  contas.push(conta);
  const contexto = await browser.newContext({ viewport: JANELA, deviceScaleFactor: 1, ...opts });
  const page = await contexto.newPage();
  await entrar(page, conta);
  return { page, contexto };
}

const linhas = (page: Page) =>
  page.getByRole("list", { name: "Agendamentos" }).getByRole("listitem");
const linhaDe = (page: Page, palavra: string) => linhas(page).filter({ hasText: palavra });
const painelAberto = (page: Page) => page.getByRole("region", { name: "Atendimento selecionado" });
const valor = (page: Page, rotulo: string) =>
  painelAberto(page).locator("dt", { hasText: rotulo }).locator("xpath=following-sibling::dd");

async function filtrar(page: Page, periodo: string, status = "Todos") {
  await page.getByLabel("Período").selectOption({ label: periodo });
  await page.getByLabel("Status", { exact: true }).selectOption({ label: status });
  await page.getByRole("button", { name: "Filtrar" }).click();
}

async function comContexto(contexto: BrowserContext, corpo: () => Promise<void>) {
  try {
    await corpo();
  } finally {
    await contexto.close();
  }
}

test.describe("admin agenda", () => {
  test("lists from today in start order and leaves yesterday out", async ({ browser }) => {
    const p = await novoPaciente();
    const a = await inserir(p, { dia: 0 });
    const b = await inserir(p, { dia: 0 });
    const c = await inserir(p, { dia: 1 });
    const ontem = await inserir(p, { dia: -1, status: "confirmado" });
    const { page, contexto } = await painel(browser);
    await comContexto(contexto, async () => {
      await page.goto("/admin/agenda");
      // A linha do topo da captura: o título e "Bloquear horário"; o cartão no menu.
      await expect(page.getByRole("heading", { level: 1 })).toHaveText(/agenda/i);
      await expect(page.getByRole("link", { name: "Bloquear horário" })).toHaveAttribute(
        "href",
        "/admin/agenda/bloqueios",
      );
      await expect(
        page.locator("[data-menu-lateral]").getByRole("region", { name: "Disponibilidade" }),
      ).toBeVisible();
      // O período padrão: de hoje em diante.
      await expect(page.getByLabel("Período")).toHaveValue("futuros");

      const minhas = linhaDe(page, p.palavra);
      const esperadas = [a, b, c].sort((x, y) => x.startsAt.localeCompare(y.startsAt));
      await expect(minhas).toHaveCount(3);
      await expect(minhas.locator("[data-quando]")).toHaveText(
        esperadas.map((e) => quando(e.startsAt)),
      );
      // Ontem fica de fora.
      await expect(page.locator(`[data-agendamento="${ontem.id}"]`)).toHaveCount(0);
      // Toda a lista em ordem de início, a partir de hoje 00:00 em Campo Grande.
      const meiaNoite = localToUtc(hoje(), "00:00").getTime();
      const ids = await linhas(page).evaluateAll((els) =>
        els.map((el) => el.getAttribute("data-agendamento")),
      );
      const { data } = await serviceClient()
        .from("appointments")
        .select("id, starts_at")
        .in("id", ids as string[]);
      const inicio = new Map((data ?? []).map((r) => [r.id, new Date(r.starts_at).getTime()]));
      // Linhas de outros testes podem ter sido apagadas entre a página e a consulta.
      const tempos = ids.flatMap((id) => (inicio.has(id!) ? [inicio.get(id!)!] : []));
      expect(tempos.length).toBeGreaterThanOrEqual(3);
      expect(tempos.every((t) => t >= meiaNoite)).toBe(true);
      expect(tempos).toEqual([...tempos].sort((x, y) => x - y));
    });
  });

  test("each row shows the appointment details", async ({ browser }) => {
    const p = await novoPaciente();
    const modelo = await modelBySlug("beltone-serene");
    const com = await inserir(p, {
      dia: 2,
      status: "confirmado",
      modalidade: "teleconsulta",
      modelo: modelo.id,
      origem: "landing-avaliacao",
    });
    const sem = await inserir(p, { dia: 3 });
    const { page, contexto } = await painel(browser);
    await comContexto(contexto, async () => {
      await page.goto("/admin/agenda?periodo=7");
      const linhaCom = page.locator(`[data-agendamento="${com.id}"]`);
      await expect(linhaCom.locator("[data-quando]")).toHaveText(quando(com.startsAt));
      await expect(linhaCom.locator("[data-nome]")).toHaveText(p.nome);
      await expect(linhaCom.locator("[data-detalhes]")).toHaveText(`${TIPO_NOME} · Teleconsulta`);
      await expect(linhaCom.locator("[data-status]")).toHaveText("Confirmado");
      await expect(linhaCom.locator("[data-extra]")).toHaveText(
        `Modelo: ${modelo.name} · Origem: landing-avaliacao`,
      );
      const linhaSem = page.locator(`[data-agendamento="${sem.id}"]`);
      await expect(linhaSem.locator("[data-detalhes]")).toHaveText(`${TIPO_NOME} · Presencial`);
      await expect(linhaSem.locator("[data-status]")).toHaveText("Pendente");
      await expect(linhaSem.locator("[data-extra]")).toHaveCount(0);
    });
  });

  test("each period lists only its appointments", async ({ browser }) => {
    const p = await novoPaciente();
    const ontem = await inserir(p, { dia: -1, status: "realizado" });
    const hojeMesmo = await inserir(p, { dia: 0 });
    const em3 = await inserir(p, { dia: 3 });
    const em10 = await inserir(p, { dia: 10 });
    const em40 = await inserir(p, { dia: 40 });
    const antigo = await inserir(p, { dia: -20, status: "realizado" });
    const { page, contexto } = await painel(browser);
    const ids = async () =>
      linhaDe(page, p.palavra).evaluateAll((els) =>
        els.map((el) => el.getAttribute("data-agendamento")),
      );
    await comContexto(contexto, async () => {
      await page.goto("/admin/agenda");
      await filtrar(page, "Hoje");
      await expect(page).toHaveURL(/periodo=hoje/);
      await expect.poll(ids).toEqual([hojeMesmo.id]);

      await filtrar(page, "Próximos 7 dias");
      await expect(page).toHaveURL(/periodo=7/);
      await expect.poll(ids).toEqual([hojeMesmo.id, em3.id]);

      await filtrar(page, "Próximos 30 dias");
      await expect(page).toHaveURL(/periodo=30/);
      await expect.poll(ids).toEqual([hojeMesmo.id, em3.id, em10.id]);

      // Os passados, do mais recente ao mais antigo.
      await filtrar(page, "Passados");
      await expect(page).toHaveURL(/periodo=passados/);
      await expect.poll(ids).toEqual([ontem.id, antigo.id]);

      await filtrar(page, "De hoje em diante");
      await expect.poll(ids).toEqual([hojeMesmo.id, em3.id, em10.id, em40.id]);
    });
  });

  test("the status filter keeps only that status in the period", async ({ browser }) => {
    const p = await novoPaciente();
    await inserir(p, { dia: 1, status: "pendente" });
    const confirmado = await inserir(p, { dia: 2, status: "confirmado" });
    await inserir(p, { dia: 3, status: "cancelado" });
    const foraDoPeriodo = await inserir(p, { dia: 12, status: "confirmado" });
    const { page, contexto } = await painel(browser);
    await comContexto(contexto, async () => {
      await page.goto("/admin/agenda");
      await filtrar(page, "Próximos 7 dias", "Confirmado");
      await expect(page).toHaveURL(/periodo=7&status=confirmado/);
      await expect(page.getByLabel("Status", { exact: true })).toHaveValue("confirmado");
      await expect(linhaDe(page, p.palavra)).toHaveCount(1);
      await expect(page.locator(`[data-agendamento="${confirmado.id}"]`)).toBeVisible();
      await expect(page.locator(`[data-agendamento="${foraDoPeriodo.id}"]`)).toHaveCount(0);
      // Todas as linhas da lista têm o status escolhido.
      const todos = await linhas(page).locator("[data-status]").allTextContents();
      expect(todos.length).toBeGreaterThan(0);
      expect(new Set(todos)).toEqual(new Set(["Confirmado"]));
    });
  });

  test("pages of 50 with anteriores and proximos", async ({ browser }) => {
    test.setTimeout(60_000);
    const p = await novoPaciente();
    const tipo = await tipoId();
    // 51 faltas antigas, uma por dia, num ano sorteado (nenhum outro teste usa).
    const base = `${1990 + Math.floor(Math.random() * 20)}-01-01`;
    const { error } = await serviceClient()
      .from("appointments")
      .insert(
        Array.from({ length: 51 }, (_, i) => {
          const inicio = localToUtc(addDays(base, i), "10:00");
          return {
            patient_id: p.id,
            type_id: tipo,
            starts_at: inicio.toISOString(),
            ends_at: new Date(inicio.getTime() + 15 * 60_000).toISOString(),
            status: "faltou" as const,
          };
        }),
      );
    if (error) throw error;
    // O que a lista deve mostrar: as faltas passadas, da mais recente à mais antiga.
    const { data: todas } = await serviceClient()
      .from("appointments")
      .select("id")
      .eq("status", "faltou")
      .lt("starts_at", localToUtc(hoje(), "00:00").toISOString())
      .order("starts_at", { ascending: false })
      .order("id");
    const esperado = (todas ?? []).map((r) => r.id);
    expect(esperado.length).toBeGreaterThan(50);

    const { page, contexto } = await painel(browser);
    const ids = () =>
      linhas(page).evaluateAll((els) => els.map((el) => el.getAttribute("data-agendamento")));
    await comContexto(contexto, async () => {
      await page.goto("/admin/agenda?periodo=passados&status=faltou");
      await expect(linhas(page)).toHaveCount(50);
      expect(await ids()).toEqual(esperado.slice(0, 50));
      await expect(page.getByRole("link", { name: "Anteriores" })).toHaveCount(0);

      await page.getByRole("link", { name: "Próximos" }).click();
      await expect(page).toHaveURL(/periodo=passados&status=faltou&pagina=2/);
      await expect(linhas(page)).toHaveCount(Math.min(50, esperado.length - 50));
      expect(await ids()).toEqual(esperado.slice(50, 100));

      await page.getByRole("link", { name: "Anteriores" }).click();
      await expect(page).toHaveURL(/\?periodo=passados&status=faltou$/);
      await expect(linhas(page)).toHaveCount(50);
      await expect(page.getByRole("link", { name: "Próximos" })).toBeVisible();
    });
  });

  test("an empty period shows the empty message", async ({ browser }) => {
    const { page, contexto } = await painel(browser);
    await comContexto(contexto, async () => {
      await page.goto("/admin/agenda");
      // Nenhum teste grava falta para hoje.
      await filtrar(page, "Hoje", "Faltou");
      await expect(page.getByText("Nenhum agendamento neste período.")).toBeVisible();
      await expect(page.getByRole("list", { name: "Agendamentos" })).toHaveCount(0);
    });
  });

  test("choosing a row opens the selected appointment", async ({ browser }) => {
    const p = await novoPaciente();
    const ag = await inserir(p, { dia: 1, status: "confirmado" });
    const { page, contexto } = await painel(browser);
    await comContexto(contexto, async () => {
      await page.goto("/admin/agenda");
      await expect(painelAberto(page)).toHaveCount(0);
      await page.locator(`[data-agendamento="${ag.id}"]`).getByRole("link").click();
      await expect(page).toHaveURL(new RegExp(`\\?id=${ag.id}$`));
      const aberto = painelAberto(page);
      await expect(aberto).toBeVisible();
      await expect(aberto.getByText(p.nome, { exact: true })).toBeVisible();
      await expect(aberto.locator("[data-detalhes]")).toHaveText(`${TIPO_NOME} · Presencial`);
      await expect(valor(page, "Quando")).toHaveText(quando(ag.startsAt));
      await expect(valor(page, "WhatsApp")).toHaveText(`(67) 9 ····-····`);
      await expect(valor(page, "Status")).toHaveText("Confirmado");
      await expect(aberto.getByLabel("Alterar status")).toBeVisible();
      await expect(aberto.getByRole("link", { name: /^WhatsApp/ })).toBeVisible();
      await expect(
        aberto.getByText("Sem dados clínicos no sistema. Lembrete por e-mail enviado 24 h antes."),
      ).toBeVisible();
      // A linha escolhida fica marcada; a lista segue ao lado a 1440 px.
      await expect(page.locator(`[data-agendamento="${ag.id}"]`).getByRole("link")).toHaveAttribute(
        "aria-current",
        "true",
      );
      await expect(page.getByRole("list", { name: "Agendamentos" })).toBeVisible();
    });
  });

  test("the whatsapp button opens wa.me in a new tab", async ({ browser }) => {
    const p = await novoPaciente();
    const ag = await inserir(p, { dia: 1 });
    const { page, contexto } = await painel(browser);
    await comContexto(contexto, async () => {
      await contexto.route("https://wa.me/**", (rota) =>
        rota.fulfill({ status: 200, contentType: "text/html", body: "<title>wa</title>" }),
      );
      await page.goto(`/admin/agenda?id=${ag.id}`);
      const botao = painelAberto(page).getByRole("link", { name: /^WhatsApp/ });
      await expect(botao).toHaveAttribute("target", "_blank");
      const [aba] = await Promise.all([page.waitForEvent("popup"), botao.click()]);
      await aba.waitForLoadState();
      expect(aba.url()).toBe(`https://wa.me/55${p.whatsapp}`);
      // O painel continua na aba do painel.
      await expect(page).toHaveURL(new RegExp(`id=${ag.id}`));
    });
  });

  test("the page never shows the full whatsapp", async ({ browser }) => {
    const p = await novoPaciente();
    const ag = await inserir(p, { dia: 1 });
    const { page, contexto } = await painel(browser);
    await comContexto(contexto, async () => {
      await page.goto(`/admin/agenda?id=${ag.id}`);
      await expect(valor(page, "WhatsApp")).toHaveText("(67) 9 ····-····");
      const texto = await page.locator("body").innerText();
      // Nada além do DDD e do primeiro dígito aparece na página.
      expect(texto).not.toContain(p.whatsapp.slice(3));
      expect(texto).not.toContain(p.whatsapp.slice(-4));
      expect(texto).not.toContain(p.whatsapp);
    });
  });

  test("alterar status offers only the valid changes", async ({ browser }) => {
    const p = await novoPaciente();
    const pendente = await inserir(p, { dia: 1, status: "pendente" });
    const confirmadoFuturo = await inserir(p, { dia: 2, status: "confirmado" });
    const confirmadoPassado = await inserir(p, { dia: -1, status: "confirmado" });
    const realizado = await inserir(p, { dia: -2, status: "realizado" });
    const cancelado = await inserir(p, { dia: 1, status: "cancelado" });
    const { page, contexto } = await painel(browser);
    const select = () => painelAberto(page).getByLabel("Alterar status");
    const opcoes = () => select().locator("option").allTextContents();
    // As mudanças que dá para escolher: as opções com valor, depois do status atual.
    const mudancas = () => select().locator('option:not([value=""])').allTextContents();
    await comContexto(contexto, async () => {
      for (const [ag, atual, esperado] of [
        [pendente, "Pendente", ["Confirmado", "Cancelado"]],
        [confirmadoFuturo, "Confirmado", ["Cancelado"]],
        [confirmadoPassado, "Confirmado", ["Realizado", "Faltou", "Cancelado"]],
        [realizado, "Realizado", ["Faltou"]],
      ] as const) {
        await page.goto(`/admin/agenda?id=${ag.id}`);
        expect(await mudancas()).toEqual(esperado);
        // O select abre mostrando o status atual, na primeira opção, sem valor.
        expect(await opcoes()).toEqual([atual, ...esperado]);
        await expect(select()).toHaveValue("");
        await expect(select().locator("option:checked")).toHaveText(atual);
      }
      // Cancelado é final.
      await page.goto(`/admin/agenda?id=${cancelado.id}`);
      await expect(valor(page, "Status")).toHaveText("Cancelado");
      await expect(painelAberto(page).getByLabel("Alterar status")).toHaveCount(0);
    });
  });

  test("confirming a pending appointment updates the panel and the list", async ({ browser }) => {
    const p = await novoPaciente();
    const ag = await inserir(p, { dia: 1, status: "pendente" });
    const { page, contexto } = await painel(browser);
    await comContexto(contexto, async () => {
      await page.goto(`/admin/agenda?id=${ag.id}`);
      await painelAberto(page).getByLabel("Alterar status").selectOption({ label: "Confirmado" });
      await painelAberto(page).getByRole("button", { name: "Salvar status" }).click();
      await expect(painelAberto(page).getByRole("status")).toHaveText("Status atualizado.");
      await expect(valor(page, "Status")).toHaveText("Confirmado");
      await expect(page.locator(`[data-agendamento="${ag.id}"] [data-status]`)).toHaveText(
        "Confirmado",
      );
      expect(await statusNoBanco(ag.id)).toBe("confirmado");
      // As opções seguem o status novo: ele primeiro, e só "Cancelado" para escolher.
      await expect(painelAberto(page).getByLabel("Alterar status").locator("option")).toHaveText([
        "Confirmado",
        "Cancelado",
      ]);
      await expect(
        painelAberto(page).getByLabel("Alterar status").locator('option:not([value=""])'),
      ).toHaveText(["Cancelado"]);
      await expect(painelAberto(page).getByLabel("Alterar status")).toHaveValue("");
    });
  });

  test("cancelling asks for confirmation", async ({ browser }) => {
    const p = await novoPaciente();
    const ag = await inserir(p, { dia: 1, status: "confirmado" });
    const { page, contexto } = await painel(browser);
    await comContexto(contexto, async () => {
      await page.goto(`/admin/agenda?id=${ag.id}`);
      await painelAberto(page).getByLabel("Alterar status").selectOption({ label: "Cancelado" });
      await painelAberto(page).getByRole("button", { name: "Salvar status" }).click();
      const dia = formatDayChip(localDate(new Date(ag.startsAt))).label;
      await expect(painelAberto(page).getByRole("alert")).toHaveText(
        `Cancelar o atendimento de ${p.nome} em ${dia} às ${formatTime(ag.startsAt)}? O paciente recebe um e-mail avisando.`,
      );
      await expect(
        painelAberto(page).getByRole("button", { name: "Cancelar atendimento" }),
      ).toBeVisible();
      expect(await statusNoBanco(ag.id)).toBe("confirmado");

      // "Voltar" fecha a pergunta e nada muda.
      await painelAberto(page).getByRole("button", { name: "Voltar" }).click();
      await expect(painelAberto(page).getByLabel("Alterar status")).toBeVisible();
      await expect(painelAberto(page).getByRole("alert")).toHaveCount(0);
      await expect(valor(page, "Status")).toHaveText("Confirmado");
      expect(await statusNoBanco(ag.id)).toBe("confirmado");
    });
  });

  test("cancelling sends the patient the cancellation email", async ({ browser }) => {
    const p = await novoPaciente();
    buscas.push(`to:${p.email}`);
    const ag = await inserir(p, { dia: 2, status: "confirmado" });
    const { page, contexto } = await painel(browser);
    await comContexto(contexto, async () => {
      await page.goto(`/admin/agenda?id=${ag.id}`);
      await painelAberto(page).getByLabel("Alterar status").selectOption({ label: "Cancelado" });
      await painelAberto(page).getByRole("button", { name: "Salvar status" }).click();
      await painelAberto(page).getByRole("button", { name: "Cancelar atendimento" }).click();
      await expect(painelAberto(page).getByRole("status")).toHaveText(
        "Atendimento cancelado. Avisamos o paciente por e-mail.",
      );
      await expect(valor(page, "Status")).toHaveText("Cancelado");
      await expect(page.locator(`[data-agendamento="${ag.id}"] [data-status]`)).toHaveText(
        "Cancelado",
      );
      expect(await statusNoBanco(ag.id)).toBe("cancelado");

      // O e-mail de cancelamento do E6, só ao paciente.
      const [resumo] = await esperar(`to:${p.email}`, 1);
      const mensagem = await ler(resumo!.ID);
      expect(mensagem.Subject).toMatch(/^Agendamento cancelado: Avaliação auditiva, /);
      expect(mensagem.Text).toContain("Seu agendamento foi cancelado.");
    });
  });

  test("a cancelled time comes back on the site", async ({ browser, request }) => {
    test.setTimeout(60_000);
    const whatsapp = testWhatsapp();
    const palavra = testWord();
    const livres = async () => {
      const resposta = await request.get(`/api/horarios?tipo=${TIPO}`);
      expect(resposta.status()).toBe(200);
      const { days } = (await resposta.json()) as { days: { times: string[] }[] };
      return days.flatMap((d) => d.times);
    };
    // Um horário que o site oferece, agendado como o site agenda.
    const agendado = await bookWithLinks({
      typeSlug: TIPO,
      modality: "presencial",
      instantes: (await livres()).slice(-40),
      whatsapp,
      name: `Joana ${palavra} Lima`,
      email: testEmail("agenda"),
    });
    const { data: paciente } = await serviceClient()
      .from("patients")
      .select("id")
      .eq("whatsapp", whatsapp)
      .single();
    pacientes.push(paciente!.id);
    expect(await livres()).not.toContain(agendado.startsAt);

    const { page, contexto } = await painel(browser);
    await comContexto(contexto, async () => {
      await page.goto(`/admin/agenda?id=${agendado.appointmentId}`);
      await painelAberto(page).getByLabel("Alterar status").selectOption({ label: "Cancelado" });
      await painelAberto(page).getByRole("button", { name: "Salvar status" }).click();
      await painelAberto(page).getByRole("button", { name: "Cancelar atendimento" }).click();
      await expect(valor(page, "Status")).toHaveText("Cancelado");
      await expect.poll(livres).toContain(agendado.startsAt);
    });
  });

  test("a change made in another window is refused", async ({ browser }) => {
    const p = await novoPaciente();
    const ag = await inserir(p, { dia: 1, status: "pendente" });
    const { page, contexto } = await painel(browser);
    await comContexto(contexto, async () => {
      await page.goto(`/admin/agenda?id=${ag.id}`);
      await expect(valor(page, "Status")).toHaveText("Pendente");
      // Em outra janela, alguém cancela o atendimento.
      await serviceClient().from("appointments").update({ status: "cancelado" }).eq("id", ag.id);

      await painelAberto(page).getByLabel("Alterar status").selectOption({ label: "Confirmado" });
      await painelAberto(page).getByRole("button", { name: "Salvar status" }).click();
      await expect(painelAberto(page).getByRole("alert")).toHaveText(
        "Este agendamento mudou enquanto você olhava. Confira o status atual.",
      );
      // O painel mostra o status gravado; nada foi gravado.
      await expect(valor(page, "Status")).toHaveText("Cancelado");
      expect(await statusNoBanco(ag.id)).toBe("cancelado");
    });
  });

  test("an expired session saves nothing and goes to the login", async ({ browser }) => {
    const p = await novoPaciente();
    const ag = await inserir(p, { dia: 1, status: "pendente" });
    const { page, contexto } = await painel(browser);
    await comContexto(contexto, async () => {
      await page.goto(`/admin/agenda?id=${ag.id}`);
      await expect(valor(page, "Status")).toHaveText("Pendente");
      // Sem pedidos em andamento: uma resposta atrasada renovaria o prazo.
      await page.waitForLoadState("networkidle");
      // O formulário ficou aberto mais de 2 horas sem uso.
      const agora = Date.now();
      await contexto.addCookies([
        {
          name: "admin_sessao",
          value: cookieDoPrazo(agora - 3 * 3600_000, agora - 121 * 60_000),
          domain: "localhost",
          path: "/admin",
          httpOnly: true,
          secure: true,
          sameSite: "Lax",
        },
      ]);
      await painelAberto(page).getByLabel("Alterar status").selectOption({ label: "Confirmado" });
      await painelAberto(page).getByRole("button", { name: "Salvar status" }).click();
      await expect(page).toHaveURL(/\/admin\/login\?/);
      const url = new URL(page.url());
      expect(url.searchParams.get("voltar")).toBe(`/admin/agenda?id=${ag.id}`);
      expect(url.searchParams.get("motivo")).toBe("expirou");
      expect(await statusNoBanco(ag.id)).toBe("pendente");
    });
  });

  test("an unknown id shows agendamento nao encontrado and the list", async ({ browser }) => {
    const p = await novoPaciente();
    const ag = await inserir(p, { dia: 0 });
    const { page, contexto } = await painel(browser);
    await comContexto(contexto, async () => {
      await page.goto("/admin/agenda?id=00000000-0000-4000-8000-000000000000");
      await expect(painelAberto(page).getByRole("alert")).toHaveText("Agendamento não encontrado.");
      await expect(page.locator(`[data-agendamento="${ag.id}"]`)).toBeVisible();
      // No celular, a lista também fica.
      await page.setViewportSize({ width: 390, height: 844 });
      await expect(page.locator(`[data-agendamento="${ag.id}"]`)).toBeVisible();
      await expect(painelAberto(page).getByRole("alert")).toBeVisible();
    });
  });

  test("works without javascript", async ({ browser }) => {
    const p = await novoPaciente();
    buscas.push(`to:${p.email}`);
    const pendente = await inserir(p, { dia: 1, status: "pendente" });
    const confirmado = await inserir(p, { dia: 2, status: "confirmado" });
    const { page, contexto } = await painel(browser, { javaScriptEnabled: false });
    await comContexto(contexto, async () => {
      await page.goto("/admin/agenda");
      // Os filtros: um formulário GET.
      await filtrar(page, "Próximos 7 dias", "Pendente");
      await expect(page).toHaveURL(/periodo=7&status=pendente/);
      await expect(linhaDe(page, p.palavra)).toHaveCount(1);

      // A linha abre o painel; "Salvar status" grava.
      await page.locator(`[data-agendamento="${pendente.id}"]`).getByRole("link").click();
      await expect(page).toHaveURL(new RegExp(`id=${pendente.id}`));
      await painelAberto(page).getByLabel("Alterar status").selectOption({ label: "Confirmado" });
      await painelAberto(page).getByRole("button", { name: "Salvar status" }).click();
      await expect(painelAberto(page).getByRole("status")).toHaveText("Status atualizado.");
      await expect(valor(page, "Status")).toHaveText("Confirmado");
      expect(await statusNoBanco(pendente.id)).toBe("confirmado");

      // A confirmação do cancelamento e o cancelamento.
      await page.goto(`/admin/agenda?id=${confirmado.id}`);
      await painelAberto(page).getByLabel("Alterar status").selectOption({ label: "Cancelado" });
      await painelAberto(page).getByRole("button", { name: "Salvar status" }).click();
      await expect(painelAberto(page).getByRole("alert")).toContainText(
        `Cancelar o atendimento de ${p.nome}`,
      );
      await painelAberto(page).getByRole("button", { name: "Voltar" }).click();
      await expect(painelAberto(page).getByLabel("Alterar status")).toBeVisible();
      expect(await statusNoBanco(confirmado.id)).toBe("confirmado");
      await painelAberto(page).getByLabel("Alterar status").selectOption({ label: "Cancelado" });
      await painelAberto(page).getByRole("button", { name: "Salvar status" }).click();
      await painelAberto(page).getByRole("button", { name: "Cancelar atendimento" }).click();
      await expect(painelAberto(page).getByRole("status")).toHaveText(
        "Atendimento cancelado. Avisamos o paciente por e-mail.",
      );
      expect(await statusNoBanco(confirmado.id)).toBe("cancelado");
      await esperar(`to:${p.email}`, 1);
    });
  });
  test("below 1024 px the panel replaces the list with voltar para a lista", async ({
    browser,
  }) => {
    const p = await novoPaciente();
    const ag = await inserir(p, { dia: 1, status: "confirmado" });
    const { page, contexto } = await painel(browser);
    await comContexto(contexto, async () => {
      const lista = page.getByRole("list", { name: "Agendamentos" });
      const voltar = painelAberto(page).getByRole("link", { name: "Voltar para a lista" });

      // A 1024 px, a lista e o painel lado a lado, sem "Voltar para a lista".
      await page.setViewportSize({ width: 1024, height: 900 });
      await page.goto(`/admin/agenda?periodo=7&id=${ag.id}`);
      await expect(lista).toBeVisible();
      await expect(painelAberto(page)).toBeVisible();
      await expect(voltar).toBeHidden();
      const listaBox = (await lista.boundingBox())!;
      const painelBox = (await painelAberto(page).boundingBox())!;
      expect(painelBox.x).toBeGreaterThanOrEqual(listaBox.x + listaBox.width);

      // Abaixo de 1024 px, o painel no lugar da lista, com "Voltar para a lista".
      for (const width of [1023, 390, 360]) {
        await page.setViewportSize({ width, height: 844 });
        await page.goto(`/admin/agenda?periodo=7&id=${ag.id}`);
        await expect(painelAberto(page)).toBeVisible();
        await expect(painelAberto(page).getByText(p.nome, { exact: true })).toBeVisible();
        await expect(lista).toBeHidden();
        await expect(page.getByLabel("Período")).toBeHidden();
        await expect(voltar).toBeVisible();
      }

      // "Voltar para a lista" volta à lista com os mesmos filtros, sem o painel.
      await voltar.click();
      await expect(page).toHaveURL(/\/admin\/agenda\?periodo=7$/);
      await expect(lista).toBeVisible();
      await expect(page.locator(`[data-agendamento="${ag.id}"]`)).toBeVisible();
      await expect(painelAberto(page)).toHaveCount(0);
      await expect(page.getByLabel("Período")).toHaveValue("7");
    });
  });

  test("has no horizontal scroll from 360 to 1440 px", async ({ browser }) => {
    const p = await novoPaciente();
    const ag = await inserir(p, { dia: 1, status: "confirmado", modelo: null, origem: "site" });
    const { page, contexto } = await painel(browser);
    const larguraExtra = () =>
      page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
    await comContexto(contexto, async () => {
      for (const width of [360, 390, 768, 1023, 1024, 1280, 1440]) {
        await page.setViewportSize({ width, height: 800 });
        for (const caminho of [...PAGINAS, `/admin/agenda?id=${ag.id}`]) {
          await page.goto(caminho);
          await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
          expect(await larguraExtra(), `${caminho} a ${width} px`).toBeLessThanOrEqual(0);
        }
      }
    });
  });

  test("salvar status sits beside the select at 1440 px", async ({ browser }) => {
    const p = await novoPaciente();
    const ag = await inserir(p, { dia: 1, status: "pendente" });
    const { page, contexto } = await painel(browser);
    const larguraExtra = () =>
      page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
    await comContexto(contexto, async () => {
      // A 1440 px, o botão ao lado do select, na mesma linha (AD-046).
      await page.goto(`/admin/agenda?id=${ag.id}`);
      const select = painelAberto(page).getByLabel("Alterar status");
      const botao = painelAberto(page).getByRole("button", { name: "Salvar status" });
      const s = (await select.boundingBox())!;
      const b = (await botao.boundingBox())!;
      expect(b.x).toBeGreaterThanOrEqual(s.x + s.width);
      expect(Math.abs(b.y + b.height / 2 - (s.y + s.height / 2))).toBeLessThanOrEqual(2);
      expect(b.height).toBeGreaterThanOrEqual(44);
      expect(s.height).toBeGreaterThanOrEqual(44);

      // Em telas estreitas pode quebrar a linha, sem rolagem lateral e com alvos de 44 px.
      for (const width of [390, 360]) {
        await page.setViewportSize({ width, height: 844 });
        await page.goto(`/admin/agenda?id=${ag.id}`);
        await expect(botao).toBeVisible();
        expect(await larguraExtra(), `${width} px`).toBeLessThanOrEqual(0);
        expect((await botao.boundingBox())!.height).toBeGreaterThanOrEqual(44);
        expect((await select.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      }
    });
  });

  test("the three pages have no axe violations", async ({ browser }) => {
    const p = await novoPaciente();
    const ag = await inserir(p, { dia: 1, status: "confirmado" });
    await inserir(p, { dia: 0, status: "pendente" });
    await inserir(p, { dia: 2, status: "pendente", modalidade: "teleconsulta" });
    const motivo = `E2E agenda ${p.palavra}`;
    const bloqueio = await bloqueioDeMadrugada(motivo);
    const { page, contexto } = await painel(browser);
    const axe = async (onde: string) =>
      expect(
        (
          await new AxeBuilder({ page })
            .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
            .analyze()
        ).violations,
        onde,
      ).toEqual([]);
    try {
      await comContexto(contexto, async () => {
        // A foto da captura: a janela de 1440 × 1000, com um atendimento escolhido.
        await page.goto(`/admin/agenda?id=${ag.id}`);
        await expect(painelAberto(page)).toBeVisible();
        await page.waitForLoadState("networkidle");
        await page.mouse.move(JANELA.width - 1, JANELA.height - 1);
        await page.screenshot({ path: FOTO });

        for (const viewport of [JANELA, { width: 390, height: 844 }]) {
          await page.setViewportSize(viewport);
          await page.goto(`/admin/agenda?id=${ag.id}`);
          await axe(`agenda com o painel a ${viewport.width} px`);
          await page.goto("/admin/agenda");
          await axe(`agenda a ${viewport.width} px`);
          await page.goto("/admin/agenda/disponibilidade");
          await axe(`disponibilidade a ${viewport.width} px`);
          await page.goto("/admin/agenda/bloqueios");
          await expect(page.locator(`[data-bloqueio="${bloqueio}"]`)).toBeVisible();
          await axe(`bloqueios a ${viewport.width} px`);
        }

        // Os estados com mensagem: a confirmação do cancelamento, o erro da disponibilidade,
        // o erro do bloqueio e a confirmação de apagar.
        await page.setViewportSize(JANELA);
        await page.goto(`/admin/agenda?id=${ag.id}`);
        await painelAberto(page).getByLabel("Alterar status").selectOption({ label: "Cancelado" });
        await painelAberto(page).getByRole("button", { name: "Salvar status" }).click();
        await expect(painelAberto(page).getByRole("button", { name: "Voltar" })).toBeVisible();
        await axe("confirmação do cancelamento");

        await page.goto("/admin/agenda/disponibilidade");
        await page.getByLabel("Antecedência mínima (horas)").fill("500");
        await page.getByRole("button", { name: "Salvar disponibilidade" }).click();
        await expect(page.getByText("Use um número de 0 a 168.")).toBeVisible();
        await axe("erro da disponibilidade");

        await page.goto("/admin/agenda/bloqueios");
        await page.getByRole("button", { name: "Salvar bloqueio" }).click();
        await expect(page.getByText("Informe uma data válida.")).toBeVisible();
        await axe("erro do bloqueio");
        await page
          .locator(`[data-bloqueio="${bloqueio}"]`)
          .getByRole("button", { name: /^Apagar o bloqueio/ })
          .click();
        await expect(
          page.locator(`[data-bloqueio="${bloqueio}"]`).getByRole("button", { name: "Voltar" }),
        ).toBeVisible();
        await axe("confirmação de apagar");
      });
    } finally {
      await serviceClient().from("blocks").delete().eq("reason", motivo);
    }
  });

  test("the three pages have 44 px targets and 18 px text", async ({ browser }) => {
    const p = await novoPaciente();
    const ag = await inserir(p, {
      dia: 1,
      status: "confirmado",
      modelo: (await modelBySlug("beltone-serene")).id,
      origem: "site",
    });
    const motivo = `E2E agenda ${p.palavra}`;
    const bloqueio = await bloqueioDeMadrugada(motivo);
    const { page, contexto } = await painel(browser);
    /** Alvos visíveis menores que 44 × 44 e textos visíveis menores que 18 px. */
    const medir = () =>
      page.evaluate(() => {
        const visivel = (el: Element) => {
          const r = el.getBoundingClientRect();
          const s = getComputedStyle(el);
          // Um elemento só para o leitor de tela (`sr-only`) mede 1 × 1 px.
          return r.width > 1 && r.height > 1 && s.visibility !== "hidden" && s.display !== "none";
        };
        const alvos = [
          ...document.querySelectorAll("a[href], button, select, input:not([type=hidden])"),
        ]
          .filter(visivel)
          .map((el) => {
            // Um radio conta pelo rótulo que o envolve, que é o alvo do clique.
            const alvo = el.matches("input[type=radio]") ? (el.closest("label") ?? el) : el;
            return { el, r: alvo.getBoundingClientRect() };
          })
          .filter(({ r }) => r.width < 44 || r.height < 44)
          .map(
            ({ el, r }) =>
              `${el.textContent?.trim() || el.getAttribute("name")} ${r.width}x${r.height}`,
          );
        const textos: string[] = [];
        const andar = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
        for (let n = andar.nextNode(); n; n = andar.nextNode()) {
          const pai = n.parentElement;
          if (!pai || !n.textContent?.trim() || !visivel(pai)) continue;
          if (pai.closest("script, style, next-route-announcer, [aria-hidden='true']")) continue;
          const px = parseFloat(getComputedStyle(pai).fontSize);
          if (px < 18) textos.push(`${n.textContent.trim()} ${px}px`);
        }
        return { alvos, textos };
      });
    try {
      await comContexto(contexto, async () => {
        for (const viewport of [JANELA, { width: 390, height: 844 }]) {
          await page.setViewportSize(viewport);
          for (const caminho of [...PAGINAS, `/admin/agenda?id=${ag.id}`]) {
            await page.goto(caminho);
            await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
            expect(await medir(), `${caminho} a ${viewport.width} px`).toEqual({
              alvos: [],
              textos: [],
            });
          }
          await page.goto("/admin/agenda/bloqueios");
          await page.getByLabel("Algumas horas").check();
          await page
            .locator(`[data-bloqueio="${bloqueio}"]`)
            .getByRole("button", { name: /^Apagar o bloqueio/ })
            .click();
          await expect(
            page.locator(`[data-bloqueio="${bloqueio}"]`).getByRole("button", { name: "Voltar" }),
          ).toBeVisible();
          expect(await medir(), `bloqueios com a confirmação a ${viewport.width} px`).toEqual({
            alvos: [],
            textos: [],
          });
        }
      });
    } finally {
      await serviceClient().from("blocks").delete().eq("reason", motivo);
    }
  });
});
