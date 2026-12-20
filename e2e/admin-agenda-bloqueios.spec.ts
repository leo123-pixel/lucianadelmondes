import { type Browser, type BrowserContext, expect, type Page, test } from "@playwright/test";
import {
  addDays,
  formatDayChip,
  localDate,
  localToUtc,
  localWeekday,
} from "../src/lib/booking/timezone";
import { apagarContas, type ContaDeTeste, criarConta, entrar } from "./admin";
import { serviceClient, testWhatsapp } from "./db";
import { testWord } from "./mailpit";

/**
 * Os bloqueios do painel no navegador (AL-04), contra a API de horários do site. Roda no
 * projeto `settings` do Playwright, ao lado de `admin-agenda-regras.spec.ts`, que troca as
 * regras enquanto este arquivo roda: as provas não dependem das regras do seed. O bloqueio
 * tira horários (vale com qualquer regra); para ver um horário antes do bloqueio ou de volta
 * depois de apagar, o teste espera o site oferecê-lo (terça às 09:00 cabe no seed e em quase
 * todas as regras que o outro arquivo grava). Cada teste apaga os bloqueios, os pacientes e a
 * conta que criou.
 */

const TIPO = "avaliacao-auditiva";
const DURACAO = 40;
const JANELA = { width: 1440, height: 1000 };
const MOTIVO = "E2E bloqueio";

type Dias = { days: { date: string; times: string[] }[] };

const contas: ContaDeTeste[] = [];
const pacientes: string[] = [];

test.describe.configure({ mode: "serial" });

test.afterEach(async () => {
  const db = serviceClient();
  await db.from("blocks").delete().like("reason", `${MOTIVO}%`);
  const ids = pacientes.splice(0);
  if (ids.length) {
    await db.from("appointments").delete().in("patient_id", ids);
    await db.from("patients").delete().in("id", ids);
  }
  await apagarContas(contas.splice(0));
});

async function painel(browser: Browser, opts: { javaScriptEnabled?: boolean } = {}) {
  const conta = await criarConta({ nome: "Luciana Bloqueios" });
  contas.push(conta);
  const contexto = await browser.newContext({ viewport: JANELA, ...opts });
  const page = await contexto.newPage();
  await entrar(page, conta);
  return { page, contexto };
}

async function comContexto(contexto: BrowserContext, corpo: () => Promise<void>) {
  try {
    await corpo();
  } finally {
    await contexto.close();
  }
}

const hoje = () => localDate(new Date());

/** A primeira terça a partir de daqui a 3 dias: longe de qualquer antecedência das regras. */
function proximaTerca() {
  let data = addDays(hoje(), 3);
  while (localWeekday(data) !== 2) data = addDays(data, 1);
  return data;
}

async function horariosDoSite(page: Page) {
  const resposta = await page.request.get(`/api/horarios?tipo=${TIPO}`);
  expect(resposta.status()).toBe(200);
  return ((await resposta.json()) as Dias).days;
}

async function horariosDoDia(page: Page, data: string) {
  return (await horariosDoSite(page)).find((d) => d.date === data)?.times ?? [];
}

/** Espera o site oferecer o instante (as regras podem estar trocadas pelo outro arquivo). */
async function esperarOferecido(page: Page, data: string, instante: string) {
  await expect
    .poll(() => horariosDoDia(page, data), { timeout: 90_000, intervals: [500] })
    .toContain(instante);
}

/** Um horário toca o período quando o atendimento de `DURACAO` minutos o cruza. */
function toca(horario: string, desde: Date, ate: Date) {
  const inicio = new Date(horario).getTime();
  return inicio < ate.getTime() && inicio + DURACAO * 60_000 > desde.getTime();
}

const form = (page: Page) => page.getByRole("form", { name: "Novo bloqueio" });
const lista = (page: Page) => page.getByRole("list", { name: "Próximos bloqueios" });
const itemDe = (page: Page, motivo: string) =>
  lista(page).getByRole("listitem").filter({ hasText: motivo });

async function bloquearDias(page: Page, inicial: string, final: string, motivo: string) {
  await form(page).getByLabel("Dia inteiro").check();
  await form(page).getByLabel("Data inicial").fill(inicial);
  await form(page).getByLabel("Data final").fill(final);
  await form(page).getByLabel("Motivo (opcional)").fill(motivo);
  await form(page).getByRole("button", { name: "Salvar bloqueio" }).click();
}

async function bloquearHoras(
  page: Page,
  data: string,
  inicio: string,
  fim: string,
  motivo: string,
) {
  await form(page).getByLabel("Algumas horas").check();
  await form(page).getByLabel("Data", { exact: true }).fill(data);
  await form(page).getByLabel("Início").fill(inicio);
  await form(page).getByLabel("Fim").fill(fim);
  await form(page).getByLabel("Motivo (opcional)").fill(motivo);
  await form(page).getByRole("button", { name: "Salvar bloqueio" }).click();
}

async function bloqueiosNoBanco(motivo: string) {
  const { data, error } = await serviceClient()
    .from("blocks")
    .select("id, starts_at, ends_at, reason")
    .eq("reason", motivo);
  if (error) throw error;
  return data.map((b) => ({
    id: b.id,
    startsAt: new Date(b.starts_at).toISOString(),
    endsAt: new Date(b.ends_at).toISOString(),
  }));
}

/** Um bloqueio gravado direto pelo service role. */
async function inserirBloqueio(desde: Date, ate: Date, motivo: string) {
  const { data, error } = await serviceClient()
    .from("blocks")
    .insert({ starts_at: desde.toISOString(), ends_at: ate.toISOString(), reason: motivo })
    .select("id")
    .single();
  if (error) throw error;
  return data.id;
}

test.describe("admin agenda bloqueios", () => {
  test("bloquear horario opens the blocks page", async ({ browser }) => {
    const { page, contexto } = await painel(browser);
    await comContexto(contexto, async () => {
      await page.goto("/admin/agenda");
      await page.getByRole("link", { name: "Bloquear horário" }).click();
      await expect(page).toHaveURL(/\/admin\/agenda\/bloqueios$/);
      await expect(page.getByRole("heading", { level: 1 })).toHaveText(/bloqueios/i);
      await expect(form(page)).toBeVisible();
      await expect(form(page).getByLabel("Dia inteiro")).toBeChecked();
      await expect(form(page).getByLabel("Data inicial")).toBeVisible();
      await expect(form(page).getByLabel("Motivo (opcional)")).toBeVisible();
      await expect(
        page.getByRole("heading", { level: 2, name: "Próximos bloqueios" }),
      ).toBeVisible();
    });
  });

  test("a whole day block empties that day on the site", async ({ browser }) => {
    const dia = proximaTerca();
    const motivo = `${MOTIVO} ${testWord()} feriado`;
    const { page, contexto } = await painel(browser);
    await comContexto(contexto, async () => {
      await esperarOferecido(page, dia, localToUtc(dia, "09:00").toISOString());

      await page.goto("/admin/agenda/bloqueios");
      await bloquearDias(page, dia, dia, motivo);
      await expect(page.getByRole("status")).toContainText("Bloqueio salvo.");

      // De 00:00 às 24:00 em Campo Grande.
      expect(await bloqueiosNoBanco(motivo)).toEqual([
        {
          id: expect.any(String),
          startsAt: localToUtc(dia, "00:00").toISOString(),
          endsAt: localToUtc(addDays(dia, 1), "00:00").toISOString(),
        },
      ]);
      expect(await horariosDoDia(page, dia)).toEqual([]);
    });
  });

  test("an hours block removes the times it touches", async ({ browser }) => {
    const dia = proximaTerca();
    const motivo = `${MOTIVO} ${testWord()} consulta`;
    const desde = localToUtc(dia, "09:00");
    const ate = localToUtc(dia, "10:00");
    const { page, contexto } = await painel(browser);
    await comContexto(contexto, async () => {
      await esperarOferecido(page, dia, desde.toISOString());

      await page.goto("/admin/agenda/bloqueios");
      await bloquearHoras(page, dia, "09:00", "10:00", motivo);
      await expect(page.getByRole("status")).toContainText("Bloqueio salvo.");

      expect(await bloqueiosNoBanco(motivo)).toEqual([
        { id: expect.any(String), startsAt: desde.toISOString(), endsAt: ate.toISOString() },
      ]);
      const depois = await horariosDoDia(page, dia);
      expect(depois).not.toContain(desde.toISOString());
      expect(depois.filter((t) => toca(t, desde, ate))).toEqual([]);
    });
  });

  test("a block over an appointment lists it and keeps it", async ({ browser }) => {
    const dia = addDays(hoje(), 20);
    const palavra = testWord();
    const nome = `Maria ${palavra} Bloqueio`;
    const db = serviceClient();
    const { data: paciente, error } = await db
      .from("patients")
      .insert({
        name: nome,
        whatsapp: testWhatsapp(),
        consent_at: new Date().toISOString(),
        consent_version: "e2e",
      })
      .select("id")
      .single();
    if (error) throw error;
    pacientes.push(paciente.id);
    const { data: tipo } = await db
      .from("appointment_types")
      .select("id")
      .eq("slug", TIPO)
      .single();
    const inicio = localToUtc(dia, "03:00");
    const { data: agendamento, error: erroAg } = await db
      .from("appointments")
      .insert({
        patient_id: paciente.id,
        type_id: tipo!.id,
        modality: "presencial",
        starts_at: inicio.toISOString(),
        ends_at: new Date(inicio.getTime() + 15 * 60_000).toISOString(),
        status: "confirmado",
      })
      .select("id")
      .single();
    if (erroAg) throw erroAg;

    // Quantos agendamentos não cancelados tocam o período, contados no banco.
    const desde = localToUtc(dia, "02:00");
    const ate = localToUtc(dia, "05:00");
    const { data: noPeriodo, error: erroPeriodo } = await db
      .from("appointments")
      .select("id")
      .lt("starts_at", ate.toISOString())
      .gt("ends_at", desde.toISOString())
      .neq("status", "cancelado");
    if (erroPeriodo) throw erroPeriodo;

    const { page, contexto } = await painel(browser);
    await comContexto(contexto, async () => {
      await page.goto("/admin/agenda/bloqueios");
      await bloquearHoras(page, dia, "02:00", "05:00", `${MOTIVO} ${palavra}`);
      const aviso = page.getByRole("status");
      await expect(aviso).toContainText("Bloqueio salvo.");
      // Singular com 1 (AD-047).
      await expect(aviso).toContainText(
        noPeriodo.length === 1
          ? "Este período tem 1 agendamento. Ele continua marcado:"
          : `Este período tem ${noPeriodo.length} agendamentos. Eles continuam marcados:`,
      );
      await expect(aviso.getByRole("listitem").filter({ hasText: palavra })).toHaveText(
        `${formatDayChip(dia).label}, 03:00, ${nome}`,
      );
      // O bloqueio foi salvo e o agendamento continua marcado.
      expect(await bloqueiosNoBanco(`${MOTIVO} ${palavra}`)).toHaveLength(1);
      const { data: depois } = await db
        .from("appointments")
        .select("status")
        .eq("id", agendamento.id)
        .single();
      expect(depois?.status).toBe("confirmado");
    });
  });

  test("lists only blocks that have not ended", async ({ browser }) => {
    const palavra = testWord();
    const agora = Date.now();
    const ontem = addDays(hoje(), -1);
    // Um que já terminou, um em andamento (perto demais de agora para o site oferecer) e
    // dois futuros gravados fora de ordem.
    await inserirBloqueio(
      localToUtc(ontem, "02:00"),
      localToUtc(ontem, "03:00"),
      `${MOTIVO} ${palavra} terminado`,
    );
    await inserirBloqueio(
      localToUtc(addDays(hoje(), 22), "02:00"),
      localToUtc(addDays(hoje(), 22), "03:00"),
      `${MOTIVO} ${palavra} depois`,
    );
    await inserirBloqueio(
      new Date(agora - 3_600_000),
      new Date(agora + 3_600_000),
      `${MOTIVO} ${palavra} agora`,
    );
    await inserirBloqueio(
      localToUtc(addDays(hoje(), 21), "02:00"),
      localToUtc(addDays(hoje(), 21), "03:00"),
      `${MOTIVO} ${palavra} antes`,
    );

    const { page, contexto } = await painel(browser);
    await comContexto(contexto, async () => {
      await page.goto("/admin/agenda/bloqueios");
      const meus = lista(page).getByRole("listitem").filter({ hasText: palavra });
      await expect(meus.locator("[data-motivo]")).toHaveText([
        `${MOTIVO} ${palavra} agora`,
        `${MOTIVO} ${palavra} antes`,
        `${MOTIVO} ${palavra} depois`,
      ]);
      await expect(meus.nth(1).locator("[data-periodo]")).toHaveText(
        `${formatDayChip(addDays(hoje(), 21)).label}, das 02:00 às 03:00`,
      );
      await expect(page.getByText(`${MOTIVO} ${palavra} terminado`)).toHaveCount(0);

      // Toda a lista em ordem de início, sem nenhum bloqueio terminado.
      const { data: todos, error } = await serviceClient()
        .from("blocks")
        .select("id, ends_at")
        .gt("ends_at", new Date().toISOString())
        .order("starts_at");
      if (error) throw error;
      const ids = await lista(page)
        .getByRole("listitem")
        .evaluateAll((itens) => itens.map((i) => i.getAttribute("data-bloqueio")));
      expect(ids).toEqual(todos.map((b) => b.id));
    });
  });

  test("apagar brings the times back", async ({ browser }) => {
    const dia = proximaTerca();
    const motivo = `${MOTIVO} ${testWord()} apagar`;
    const desde = localToUtc(dia, "09:00");
    const id = await inserirBloqueio(desde, localToUtc(dia, "10:00"), motivo);
    const { page, contexto } = await painel(browser);
    await comContexto(contexto, async () => {
      expect(await horariosDoDia(page, dia)).not.toContain(desde.toISOString());

      await page.goto("/admin/agenda/bloqueios");
      const item = itemDe(page, motivo);
      const periodo = `${formatDayChip(dia).label}, das 09:00 às 10:00`;
      await item.getByRole("button", { name: `Apagar o bloqueio de ${periodo}` }).click();
      await expect(item.getByRole("alert")).toHaveText(
        `Apagar o bloqueio de ${periodo}? Os horários voltam a aparecer no site.`,
      );
      await item.getByRole("button", { name: "Apagar bloqueio" }).click();
      await expect(page.getByRole("status")).toHaveText("Bloqueio apagado.");
      await expect(itemDe(page, motivo)).toHaveCount(0);

      const { data } = await serviceClient().from("blocks").select("id").eq("id", id);
      expect(data).toEqual([]);
      await esperarOferecido(page, dia, desde.toISOString());
    });
  });

  test("the reason never reaches the public site", async ({ browser }) => {
    const motivo = `${MOTIVO} ${testWord()} viagem particular`;
    const dia = proximaTerca();
    const { page, contexto } = await painel(browser);
    await comContexto(contexto, async () => {
      await page.goto("/admin/agenda/bloqueios");
      await bloquearHoras(page, dia, "11:00", "12:00", motivo);
      await expect(page.getByRole("status")).toContainText("Bloqueio salvo.");
      // No painel, o motivo aparece.
      await expect(itemDe(page, motivo).locator("[data-motivo]")).toHaveText(motivo);

      // No site: nem no HTML do /agendar, nem nos horários, nem na página aberta.
      const html = await (await page.request.get(`/agendar?tipo=${TIPO}`)).text();
      expect(html).not.toContain(motivo);
      const horarios = await (await page.request.get(`/api/horarios?tipo=${TIPO}`)).text();
      expect(horarios).not.toContain(motivo);
      expect(horarios).not.toContain("reason");
      const site = await contexto.newPage();
      await site.goto(`/agendar?tipo=${TIPO}`);
      await site.waitForLoadState("networkidle");
      expect(await site.content()).not.toContain(motivo);
    });
  });

  test("saves and deletes without javascript", async ({ browser }) => {
    const dia = addDays(hoje(), 25);
    const motivo = `${MOTIVO} ${testWord()} sem js`;
    const { page, contexto } = await painel(browser, { javaScriptEnabled: false });
    await comContexto(contexto, async () => {
      await page.goto("/admin/agenda/bloqueios");
      // Sem JavaScript, o CSS ainda mostra só os campos do tipo escolhido.
      await expect(form(page).getByLabel("Fim")).toBeHidden();
      await bloquearHoras(page, dia, "02:00", "03:00", motivo);
      await expect(page.getByRole("status")).toContainText("Bloqueio salvo.");
      expect(await bloqueiosNoBanco(motivo)).toEqual([
        {
          id: expect.any(String),
          startsAt: localToUtc(dia, "02:00").toISOString(),
          endsAt: localToUtc(dia, "03:00").toISOString(),
        },
      ]);

      // Um erro sem JavaScript aparece junto do campo e nada é gravado.
      await bloquearHoras(page, dia, "04:00", "03:00", `${motivo} invertido`);
      await expect(form(page).getByRole("alert")).toHaveText(
        "Atenção: O fim precisa ser depois do início.",
      );
      expect(await bloqueiosNoBanco(`${motivo} invertido`)).toEqual([]);

      // "Apagar" pergunta; "Voltar" fecha sem apagar; "Apagar bloqueio" apaga.
      const periodo = `${formatDayChip(dia).label}, das 02:00 às 03:00`;
      await itemDe(page, motivo)
        .getByRole("button", { name: `Apagar o bloqueio de ${periodo}` })
        .click();
      await expect(itemDe(page, motivo).getByRole("alert")).toContainText(
        `Apagar o bloqueio de ${periodo}?`,
      );
      await itemDe(page, motivo).getByRole("button", { name: "Voltar" }).click();
      await expect(itemDe(page, motivo).getByRole("alert")).toHaveCount(0);
      expect(await bloqueiosNoBanco(motivo)).toHaveLength(1);

      await itemDe(page, motivo)
        .getByRole("button", { name: `Apagar o bloqueio de ${periodo}` })
        .click();
      await itemDe(page, motivo).getByRole("button", { name: "Apagar bloqueio" }).click();
      await expect(page.getByRole("status")).toHaveText("Bloqueio apagado.");
      await expect(itemDe(page, motivo)).toHaveCount(0);
      expect(await bloqueiosNoBanco(motivo)).toEqual([]);
    });
  });

  test("a block across midnight removes the times of both days", async ({ browser }) => {
    // Terça e quarta abrem no seed e nas regras que `admin-agenda-regras.spec.ts` grava.
    const terca = proximaTerca();
    const quarta = addDays(terca, 1);
    const motivo = `${MOTIVO} ${testWord()} dois dias`;
    const { page, contexto } = await painel(browser);
    await comContexto(contexto, async () => {
      await esperarOferecido(page, terca, localToUtc(terca, "09:00").toISOString());
      await esperarOferecido(page, quarta, localToUtc(quarta, "09:00").toISOString());

      await page.goto("/admin/agenda/bloqueios");
      await bloquearDias(page, terca, quarta, motivo);
      await expect(page.getByRole("status")).toContainText("Bloqueio salvo.");

      // Um bloqueio só, de 00:00 da terça às 24:00 da quarta em Campo Grande, cruzando a
      // meia-noite entre os dois dias.
      expect(await bloqueiosNoBanco(motivo)).toEqual([
        {
          id: expect.any(String),
          startsAt: localToUtc(terca, "00:00").toISOString(),
          endsAt: localToUtc(addDays(quarta, 1), "00:00").toISOString(),
        },
      ]);
      const dias = await horariosDoSite(page);
      expect(dias.find((d) => d.date === terca)?.times ?? []).toEqual([]);
      expect(dias.find((d) => d.date === quarta)?.times ?? []).toEqual([]);
    });
  });
  test("the same form sent twice saves one block", async ({ browser }) => {
    const dia = addDays(hoje(), 26);
    const motivo = `${MOTIVO} ${testWord()} duas vezes`;
    const { page, contexto } = await painel(browser, { javaScriptEnabled: false });
    await comContexto(contexto, async () => {
      await page.goto("/admin/agenda/bloqueios");
      const id = await form(page).locator('input[name="id"]').inputValue();

      // O primeiro envio, sem JavaScript, pelo navegador; o pedido é guardado como foi.
      const enviado = page.waitForRequest(
        (r) => r.method() === "POST" && new URL(r.url()).pathname === "/admin/agenda/bloqueios",
      );
      await bloquearHoras(page, dia, "02:00", "03:00", motivo);
      const pedido = await enviado;
      await expect(page.getByRole("status")).toContainText("Bloqueio salvo.");
      expect(await bloqueiosNoBanco(motivo)).toEqual([
        {
          id,
          startsAt: localToUtc(dia, "02:00").toISOString(),
          endsAt: localToUtc(dia, "03:00").toISOString(),
        },
      ]);

      // O mesmo formulário outra vez (o mesmo corpo, com o mesmo id), contra o banco de verdade.
      const cabecalhos = pedido.headers();
      const resposta = await page.request.post(pedido.url(), {
        headers: {
          "content-type": cabecalhos["content-type"],
          ...(cabecalhos.origin ? { origin: cabecalhos.origin } : {}),
        },
        data: pedido.postDataBuffer()!,
      });
      expect(resposta.status()).toBe(200);
      await page.setContent(await resposta.text());
      await expect(page.getByRole("status")).toContainText("Bloqueio salvo.");
      await expect(page.getByRole("alert")).toHaveCount(0);

      // Um bloqueio só, o do primeiro envio.
      expect(await bloqueiosNoBanco(motivo)).toEqual([
        {
          id,
          startsAt: localToUtc(dia, "02:00").toISOString(),
          endsAt: localToUtc(dia, "03:00").toISOString(),
        },
      ]);
    });
  });
});
