import { type Browser, type BrowserContext, expect, type Page, test } from "@playwright/test";
import { addDays, localDate, localToUtc, localWeekday } from "../src/lib/booking/timezone";
import { apagarContas, type ContaDeTeste, criarConta, entrar } from "./admin";
import { serviceClient, testWhatsapp } from "./db";

/**
 * A disponibilidade do painel no navegador (AL-03), contra a API de horários do site. As
 * regras e os três campos são globais: este arquivo roda no projeto `settings` do
 * Playwright (depois de todos os outros), um teste por vez, e cada teste volta as regras e os
 * campos aos do seed no fim, mesmo quando falha.
 */

const TIPO = "avaliacao-auditiva";
const DURACAO = 40;
const JANELA = { width: 1440, height: 1000 };

type Faixa = { weekday: number; start_time: string; end_time: string };
type Dias = { days: { date: string; times: string[] }[] };

const SEED_FAIXAS: Faixa[] = [1, 2, 3, 4, 5].flatMap((weekday) => [
  { weekday, start_time: "08:00", end_time: "12:00" },
  { weekday, start_time: "13:30", end_time: "18:00" },
]);
const SEED_CAMPOS = {
  booking_min_notice_hours: 12,
  reschedule_deadline_hours: 24,
  slot_step_minutes: 30,
};

/** Troca as regras e os campos direto no banco (service role). */
async function gravarRegras(faixas: Faixa[], campos: Partial<typeof SEED_CAMPOS> = {}) {
  const db = serviceClient();
  const apagar = await db.from("availability_rules").delete().gte("weekday", 0);
  if (apagar.error) throw apagar.error;
  if (faixas.length) {
    const { error } = await db.from("availability_rules").insert(faixas);
    if (error) throw error;
  }
  const { error } = await db
    .from("settings")
    .update({ ...SEED_CAMPOS, ...campos })
    .eq("id", 1);
  if (error) throw error;
}

const restaurar = () => gravarRegras(SEED_FAIXAS);

async function regrasNoBanco() {
  const { data, error } = await serviceClient()
    .from("availability_rules")
    .select("weekday, start_time, end_time")
    .order("weekday")
    .order("start_time");
  if (error) throw error;
  return data.map((f) => ({
    weekday: f.weekday,
    start_time: f.start_time.slice(0, 5),
    end_time: f.end_time.slice(0, 5),
  }));
}

async function camposNoBanco() {
  const { data, error } = await serviceClient()
    .from("settings")
    .select("booking_min_notice_hours, reschedule_deadline_hours, slot_step_minutes")
    .eq("id", 1)
    .single();
  if (error) throw error;
  return data;
}

const contas: ContaDeTeste[] = [];
const pacientes: string[] = [];

test.describe.configure({ mode: "serial" });

test.afterEach(async () => {
  const db = serviceClient();
  const ids = pacientes.splice(0);
  try {
    if (ids.length) {
      await db.from("appointments").delete().in("patient_id", ids);
      await db.from("patients").delete().in("id", ids);
    }
    await apagarContas(contas.splice(0));
  } finally {
    await restaurar();
  }
});

test.afterAll(async () => {
  await restaurar();
});

async function painel(browser: Browser, opts: { javaScriptEnabled?: boolean } = {}) {
  const conta = await criarConta({ nome: "Luciana Regras" });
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

const NOMES = ["Domingo", "Segunda", "Terça", "Quarta", "Quinta", "Sexta", "Sábado"];
const dia = (page: Page, weekday: number) => page.locator(`fieldset[data-dia="${weekday}"]`);
const faixasDe = (page: Page, weekday: number) => dia(page, weekday).locator("[data-faixa]");
const salvar = (page: Page) => page.getByRole("button", { name: "Salvar disponibilidade" });

async function horariosDoSite(page: Page) {
  const resposta = await page.request.get(`/api/horarios?tipo=${TIPO}`);
  expect(resposta.status()).toBe(200);
  return ((await resposta.json()) as Dias).days;
}

/** Os horários que uma faixa oferece num dia: no início e a cada `passo`, enquanto cabem. */
function horariosDaFaixa(data: string, inicio: string, fim: string, passo: number) {
  const ate = localToUtc(data, fim).getTime();
  const saida: string[] = [];
  for (let t = localToUtc(data, inicio).getTime(); t + DURACAO * 60_000 <= ate;) {
    saida.push(new Date(t).toISOString());
    t += passo * 60_000;
  }
  return saida;
}

async function novoPaciente() {
  const { data, error } = await serviceClient()
    .from("patients")
    .insert({
      name: `Maria Regras ${Date.now()}`,
      whatsapp: testWhatsapp(),
      consent_at: new Date().toISOString(),
      consent_version: "e2e",
    })
    .select("id")
    .single();
  if (error) throw error;
  pacientes.push(data.id);
  return data.id;
}

/** Dia, dia da semana e hora de um instante em Campo Grande, sem os helpers da aplicação. */
const RELOGIO = new Intl.DateTimeFormat("en-CA", {
  timeZone: "America/Campo_Grande",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  weekday: "short",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});
const SEMANA = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

function noRelogio(instante: string) {
  const p = Object.fromEntries(
    RELOGIO.formatToParts(new Date(instante)).map((x) => [x.type, x.value]),
  );
  return {
    dia: `${p.year}-${p.month}-${p.day}`,
    weekday: SEMANA.indexOf(p.weekday),
    hora: `${p.hour}:${p.minute}`,
  };
}

/** O atendimento cabe inteiro numa faixa do seed do seu dia. */
function cabeNoSeed(inicio: string, fim: string) {
  const de = noRelogio(inicio);
  const ate = noRelogio(fim);
  return (
    de.dia === ate.dia &&
    SEED_FAIXAS.some(
      (f) => f.weekday === de.weekday && f.start_time <= de.hora && ate.hora <= f.end_time,
    )
  );
}

/** Um agendamento futuro de madrugada (fora de qualquer faixa), gravado pelo service role. */
async function agendamentoDeMadrugada(paciente: string, dias: number) {
  const db = serviceClient();
  const { data: tipo, error: erroTipo } = await db
    .from("appointment_types")
    .select("id")
    .eq("slug", TIPO)
    .single();
  if (erroTipo) throw erroTipo;
  const data = addDays(localDate(new Date()), dias);
  for (let tentativa = 0; tentativa < 40; tentativa++) {
    const hora = `0${Math.floor(Math.random() * 7)}:${["00", "15", "30", "45"][Math.floor(Math.random() * 4)]}`;
    const inicio = localToUtc(data, hora);
    const { data: linha, error } = await db
      .from("appointments")
      .insert({
        patient_id: paciente,
        type_id: tipo.id,
        modality: "presencial",
        starts_at: inicio.toISOString(),
        ends_at: new Date(inicio.getTime() + 15 * 60_000).toISOString(),
        status: "confirmado",
      })
      .select("id")
      .single();
    if (!error) return linha.id;
    if (error.code !== "23P01") throw error;
  }
  throw new Error("nenhum horário livre de madrugada");
}

test.describe("admin agenda regras", () => {
  test("the menu card shows the saved rules and links to editar regras", async ({ browser }) => {
    await gravarRegras(
      [
        { weekday: 2, start_time: "09:00", end_time: "11:00" },
        { weekday: 2, start_time: "14:00", end_time: "17:00" },
        { weekday: 3, start_time: "09:00", end_time: "11:00" },
        { weekday: 3, start_time: "14:00", end_time: "17:00" },
        { weekday: 6, start_time: "08:00", end_time: "12:00" },
      ],
      { booking_min_notice_hours: 6, reschedule_deadline_hours: 48 },
    );
    const { page, contexto } = await painel(browser);
    await comContexto(contexto, async () => {
      await page.goto("/admin/agenda");
      const cartao = page
        .locator("[data-menu-lateral]")
        .getByRole("region", { name: "Disponibilidade" });
      await expect(cartao.getByRole("listitem")).toHaveText([
        "Ter e qua · 09:00 às 17:00",
        "Intervalo 11:00 às 14:00",
        "Sáb · 08:00 às 12:00",
        "Antecedência mínima 6 h",
        "Reagendar até 48 h antes",
      ]);
      await cartao.getByRole("link", { name: "Editar regras" }).click();
      await expect(page).toHaveURL(/\/admin\/agenda\/disponibilidade$/);
      await expect(page.getByRole("heading", { level: 1 })).toHaveText(/disponibilidade/i);
    });
  });

  test("the page shows the saved rules", async ({ browser }) => {
    await gravarRegras(
      [
        { weekday: 2, start_time: "09:00", end_time: "11:00" },
        { weekday: 2, start_time: "14:00", end_time: "17:00" },
        { weekday: 6, start_time: "08:00", end_time: "12:00" },
      ],
      { booking_min_notice_hours: 6, reschedule_deadline_hours: 48, slot_step_minutes: 45 },
    );
    const { page, contexto } = await painel(browser);
    await comContexto(contexto, async () => {
      await page.goto("/admin/agenda/disponibilidade");
      // Segunda a domingo, nessa ordem.
      await expect(page.locator("fieldset[data-dia] legend")).toHaveText([
        ...NOMES.slice(1),
        NOMES[0],
      ]);
      const terca = faixasDe(page, 2);
      await expect(terca).toHaveCount(2);
      await expect(terca.nth(0).getByLabel("Início")).toHaveValue("09:00");
      await expect(terca.nth(0).getByLabel("Fim")).toHaveValue("11:00");
      await expect(terca.nth(1).getByLabel("Início")).toHaveValue("14:00");
      await expect(terca.nth(1).getByLabel("Fim")).toHaveValue("17:00");
      await expect(faixasDe(page, 6)).toHaveCount(1);
      await expect(faixasDe(page, 6).getByLabel("Início")).toHaveValue("08:00");
      for (const fechado of [1, 3, 4, 5, 0]) {
        await expect(faixasDe(page, fechado)).toHaveCount(0);
        await expect(dia(page, fechado)).toContainText("Fechado");
      }
      await expect(page.getByLabel("Antecedência mínima (horas)")).toHaveValue("6");
      await expect(page.getByLabel("Reagendar até (horas antes)")).toHaveValue("48");
      await expect(page.getByLabel("Intervalo entre horários")).toHaveValue("45");
    });
  });

  test("adicionar faixa and remover work without javascript", async ({ browser }) => {
    const { page, contexto } = await painel(browser, { javaScriptEnabled: false });
    await comContexto(contexto, async () => {
      await page.goto("/admin/agenda/disponibilidade");
      await expect(faixasDe(page, 6)).toHaveCount(0);
      // Um campo já mudado continua como estava depois de "Adicionar faixa".
      await page.getByLabel("Antecedência mínima (horas)").fill("30");

      await page.getByRole("button", { name: "Adicionar faixa em sábado" }).click();
      await expect(faixasDe(page, 6)).toHaveCount(1);
      await expect(faixasDe(page, 6).getByLabel("Início")).toHaveValue("");
      await expect(page.getByLabel("Antecedência mínima (horas)")).toHaveValue("30");

      await page.getByRole("button", { name: "Remover a faixa 1 de segunda" }).click();
      await expect(faixasDe(page, 1)).toHaveCount(1);
      await expect(faixasDe(page, 1).getByLabel("Início")).toHaveValue("13:30");
      await expect(faixasDe(page, 6)).toHaveCount(1);

      await page.getByRole("button", { name: "Remover a faixa 1 de sábado" }).click();
      await expect(faixasDe(page, 6)).toHaveCount(0);
      await expect(dia(page, 6)).toContainText("Fechado");

      // Nada foi gravado: só "Salvar disponibilidade" grava.
      await expect(page.getByRole("status")).toHaveCount(0);
      expect(await regrasNoBanco()).toEqual(SEED_FAIXAS.toSorted(ordem));
      expect(await camposNoBanco()).toEqual(SEED_CAMPOS);
    });
  });

  test("the site offers only the new times", async ({ browser }) => {
    // O dia da semana daqui a 3 dias: com 48 h de antecedência, a próxima vez já tem horários.
    const hoje = localDate(new Date());
    const alvo = localWeekday(addDays(hoje, 3));
    await gravarRegras([{ weekday: alvo, start_time: "08:00", end_time: "12:00" }]);
    const { page, contexto } = await painel(browser);
    await comContexto(contexto, async () => {
      await page.goto("/admin/agenda/disponibilidade");
      const faixa = faixasDe(page, alvo);
      await faixa.getByLabel("Início").fill("09:00");
      await faixa.getByLabel("Fim").fill("11:00");
      await page.getByLabel("Antecedência mínima (horas)").fill("48");
      await page.getByLabel("Intervalo entre horários").selectOption({ label: "20 minutos" });
      const salvo = Date.now();
      await salvar(page).click();
      await expect(page.getByRole("status")).toContainText("Disponibilidade salva.");

      const dias = await horariosDoSite(page);
      expect(dias.length).toBeGreaterThan(0);
      const limite = salvo + 48 * 3_600_000 - 60_000;
      for (const { date, times } of dias) {
        expect(localWeekday(date)).toBe(alvo);
        const esperados = horariosDaFaixa(date, "09:00", "11:00", 20);
        for (const t of times) {
          expect(esperados).toContain(t);
          expect(new Date(t).getTime()).toBeGreaterThanOrEqual(limite);
        }
      }
      // Um dia longe da antecedência tem os cinco: 09:00, 09:20, 09:40, 10:00 e 10:20.
      const longe = dias.filter((d) => d.date >= addDays(hoje, 10));
      expect(longe.length).toBeGreaterThan(0);
      expect(
        longe.some(
          ({ date, times }) =>
            times.every((t, i) => t === horariosDaFaixa(date, "09:00", "11:00", 20)[i]) &&
            times.length === 5,
        ),
      ).toBe(true);
    });
  });

  test("says how many future appointments are outside and keeps them", async ({ browser }) => {
    const paciente = await novoPaciente();
    const meus = [
      await agendamentoDeMadrugada(paciente, 2),
      await agendamentoDeMadrugada(paciente, 5),
    ];
    const { page, contexto } = await painel(browser);
    await comContexto(contexto, async () => {
      await page.goto("/admin/agenda/disponibilidade");
      await page.getByLabel("Intervalo entre horários").selectOption({ label: "15 minutos" });

      // Quantos ficam fora pelas regras do seed, contados no próprio teste: os dois criados
      // aqui (de madrugada, fora de qualquer faixa) mais os outros futuros não cancelados que
      // não cabem inteiros numa faixa do seed no relógio de Campo Grande.
      const agora = new Date();
      const { data: outros, error } = await serviceClient()
        .from("appointments")
        .select("id, starts_at, ends_at")
        .gte("starts_at", agora.toISOString())
        .neq("status", "cancelado")
        .not("id", "in", `(${meus.join(",")})`);
      if (error) throw error;
      const fora = meus.length + outros.filter((a) => !cabeNoSeed(a.starts_at, a.ends_at)).length;
      expect(fora).toBeGreaterThanOrEqual(2);

      await salvar(page).click();
      const aviso = page.getByRole("status");
      await expect(aviso).toContainText("Disponibilidade salva.");
      await expect(aviso).toContainText(
        `${fora} agendamentos futuros ficaram fora do novo horário. Eles continuam marcados.`,
      );
      await aviso.getByRole("link", { name: "Ver na lista" }).click();
      await expect(page).toHaveURL(/\/admin\/agenda$/);

      // Os dois continuam marcados.
      const { data: depois, error: erroDepois } = await serviceClient()
        .from("appointments")
        .select("id, status")
        .in("id", meus);
      if (erroDepois) throw erroDepois;
      expect(depois.map((a) => a.status)).toEqual(["confirmado", "confirmado"]);
    });
  });

  test("a day without ranges has no times on the site", async ({ browser }) => {
    const { page, contexto } = await painel(browser);
    await comContexto(contexto, async () => {
      const antes = await horariosDoSite(page);
      expect(antes.some((d) => localWeekday(d.date) === 1)).toBe(true);

      await page.goto("/admin/agenda/disponibilidade");
      await page.getByRole("button", { name: "Remover a faixa 2 de segunda" }).click();
      await expect(faixasDe(page, 1)).toHaveCount(1);
      await page.getByRole("button", { name: "Remover a faixa 1 de segunda" }).click();
      await expect(faixasDe(page, 1)).toHaveCount(0);
      await salvar(page).click();
      await expect(page.getByRole("status")).toContainText("Disponibilidade salva.");
      expect((await regrasNoBanco()).filter((f) => f.weekday === 1)).toEqual([]);

      const depois = await horariosDoSite(page);
      expect(depois.some((d) => localWeekday(d.date) === 1)).toBe(false);
      // Os outros dias continuam abertos.
      expect(depois.some((d) => localWeekday(d.date) === 2)).toBe(true);
    });
  });

  test("saves without javascript", async ({ browser }) => {
    const { page, contexto } = await painel(browser, { javaScriptEnabled: false });
    await comContexto(contexto, async () => {
      await page.goto("/admin/agenda/disponibilidade");
      await page.getByRole("button", { name: "Adicionar faixa em sábado" }).click();
      const sabado = faixasDe(page, 6);
      await sabado.getByLabel("Início").fill("09:00");
      await sabado.getByLabel("Fim").fill("12:00");
      await page.getByLabel("Reagendar até (horas antes)").fill("36");
      await salvar(page).click();
      await expect(page.getByRole("status")).toContainText("Disponibilidade salva.");

      expect(await regrasNoBanco()).toEqual(
        [...SEED_FAIXAS, { weekday: 6, start_time: "09:00", end_time: "12:00" }].toSorted(ordem),
      );
      expect(await camposNoBanco()).toEqual({ ...SEED_CAMPOS, reschedule_deadline_hours: 36 });

      // Um erro sem JavaScript aparece junto da faixa e nada é gravado.
      await sabado.getByLabel("Fim").fill("08:00");
      await salvar(page).click();
      await expect(faixasDe(page, 6).getByRole("alert")).toHaveText(
        "Atenção: O fim precisa ser depois do início.",
      );
      expect((await regrasNoBanco()).filter((f) => f.weekday === 6)).toEqual([
        { weekday: 6, start_time: "09:00", end_time: "12:00" },
      ]);

      // O cartão do menu já mostra o sábado.
      await page.goto("/admin/agenda");
      await expect(
        page.locator("[data-menu-lateral]").getByRole("region", { name: "Disponibilidade" }),
      ).toContainText("Sáb · 09:00 às 12:00");
    });
  });
});

function ordem(a: Faixa, b: Faixa) {
  return a.weekday - b.weekday || a.start_time.localeCompare(b.start_time);
}
