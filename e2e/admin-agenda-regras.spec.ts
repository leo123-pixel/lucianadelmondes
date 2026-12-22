import { type BrowserContext, expect, type Page, test } from "@playwright/test";
import { addDays, localToUtc, localWeekday } from "../src/lib/booking/timezone";
import type { ContaDeTeste } from "./admin";
import {
  abrirPainel,
  type AgendamentoDeTeste,
  apagarContas,
  apagarPacientes,
  criarAgendamento,
  dataLocal,
  horariosDoSite,
  statusNoBanco,
} from "./agenda-admin";
import { serviceClient } from "./db";
import { testWord } from "./mailpit";

/**
 * Disponibilidade e bloqueios no navegador (E8, AL-03 e AL-04). Mudam as regras que o site
 * inteiro usa: rodam num projeto próprio, em série e depois dos outros, e cada teste começa
 * com as regras do banco local e as devolve no fim.
 */
test.describe.configure({ mode: "default" });

type Faixa = readonly [inicio: string, fim: string];

const SEG_A_SEX: readonly Faixa[] = [
  ["08:00", "12:00"],
  ["13:30", "18:00"],
];
const DURACAO = 40; // "Avaliação auditiva" no seed

const contas: ContaDeTeste[] = [];
const whatsapps: string[] = [];
const contextos: BrowserContext[] = [];
let motivo = "";

async function regrasDoBanco() {
  const db = serviceClient();
  const [faixas, settings] = await Promise.all([
    db
      .from("availability_rules")
      .select("weekday, start_time, end_time, valid_from, valid_to")
      .order("weekday")
      .order("start_time")
      .throwOnError(),
    db
      .from("settings")
      .select("booking_min_notice_hours, reschedule_deadline_hours, slot_step_minutes")
      .eq("id", 1)
      .single()
      .throwOnError(),
  ]);
  return { faixas: faixas.data, settings: settings.data };
}

let originais: Awaited<ReturnType<typeof regrasDoBanco>>;

async function devolverRegras() {
  const db = serviceClient();
  await db.from("availability_rules").delete().gte("weekday", 0).throwOnError();
  await db.from("availability_rules").insert(originais.faixas).throwOnError();
  await db.from("settings").update(originais.settings).eq("id", 1).throwOnError();
}

test.beforeAll(async () => {
  originais = await regrasDoBanco();
});
test.beforeEach(() => {
  motivo = `Motivo ${testWord()}`;
});
test.afterEach(async () => {
  for (const contexto of contextos.splice(0)) await contexto.close();
  await devolverRegras();
  await serviceClient().from("blocks").delete().eq("reason", motivo).throwOnError();
  await apagarPacientes(whatsapps.splice(0));
  await apagarContas(contas.splice(0));
});

const REGRAS = "/admin/agenda/disponibilidade";

async function abrir(
  browser: Parameters<typeof abrirPainel>[0],
  caminho: string,
  opts: { semJs?: boolean; viewport?: { width: number; height: number } } = {},
) {
  const { page, contexto } = await abrirPainel(browser, { contas, ...opts });
  contextos.push(contexto);
  await page.goto(caminho);
  return page;
}

async function agendamento(opts: Parameters<typeof criarAgendamento>[0]) {
  const criado = await criarAgendamento({ nome: `Paciente ${testWord()}`, ...opts });
  whatsapps.push(criado.whatsapp);
  return criado;
}

/** Quantos dias faltam para a próxima data deste dia da semana, a pelo menos 8 dias. */
function diasAte(diaDaSemana: number) {
  for (let i = 8; ; i++) if (localWeekday(dataLocal(i)) === diaDaSemana) return i;
}

const hora = (dias: number, h: string) => localToUtc(dataLocal(dias), h).toISOString();

/** Os inícios que uma faixa oferece com este intervalo entre horários. */
function inicios(dias: number, faixas: readonly Faixa[], passo: number) {
  const minutos = (h: string) => Number(h.slice(0, 2)) * 60 + Number(h.slice(3));
  const saida: string[] = [];
  for (const [inicio, fim] of faixas)
    for (let m = minutos(inicio); m + DURACAO <= minutos(fim); m += passo)
      saida.push(
        hora(
          dias,
          `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`,
        ),
      );
  return saida;
}

const dia = (page: Page, nome: string) => page.getByRole("group", { name: nome, exact: true });
const faixasDe = (page: Page, nome: string) => dia(page, nome).locator("[data-faixa]");

/** Troca as faixas de um dia pelas dadas, com os botões da tela. */
async function preencherDia(page: Page, nome: string, faixas: readonly Faixa[]) {
  for (let resta = await faixasDe(page, nome).count(); resta > 0; resta--) {
    await dia(page, nome)
      .getByRole("button", { name: /^Remover/ })
      .first()
      .click();
    await expect(faixasDe(page, nome)).toHaveCount(resta - 1);
  }
  for (const [i, [inicio, fim]] of faixas.entries()) {
    await dia(page, nome)
      .getByRole("button", { name: /^Adicionar faixa/ })
      .click();
    await expect(faixasDe(page, nome)).toHaveCount(i + 1);
    await faixasDe(page, nome).nth(i).getByLabel("Início").fill(inicio);
    await faixasDe(page, nome).nth(i).getByLabel("Fim").fill(fim);
  }
}

const salvarRegras = (page: Page) =>
  page.getByRole("button", { name: "Salvar disponibilidade" }).click();
const regrasSalvas = (page: Page) => expect(page.getByText("Disponibilidade salva.")).toBeVisible();

test.describe("admin regras", () => {
  test("the card in the menu shows the saved rules", async ({ browser }) => {
    const page = await abrir(browser, "/admin/agenda");
    const cartao = page.locator("[data-menu-lateral] [data-disponibilidade]");
    await expect(cartao.getByRole("listitem")).toHaveText([
      "Seg a sex · 08:00 às 18:00",
      "Intervalo 12:00 às 13:30",
      `Antecedência mínima ${originais.settings.booking_min_notice_hours} h`,
      `Reagendar até ${originais.settings.reschedule_deadline_hours} h antes`,
    ]);
    await cartao.getByRole("link", { name: "Editar regras" }).click();
    await expect(page).toHaveURL(new RegExp(`${REGRAS}$`));
    await expect(cartao).toBeVisible();
    await page.goto("/admin/leads");
    await expect(cartao).toHaveCount(0);
  });

  test("the page opens with the saved rules", async ({ browser }) => {
    const page = await abrir(browser, REGRAS);
    await expect(page.locator("fieldset > legend")).toHaveText([
      "Segunda",
      "Terça",
      "Quarta",
      "Quinta",
      "Sexta",
      "Sábado",
      "Domingo",
    ]);
    for (const nome of ["Segunda", "Sexta"])
      for (const [i, [inicio, fim]] of SEG_A_SEX.entries()) {
        await expect(faixasDe(page, nome).nth(i).getByLabel("Início")).toHaveValue(inicio);
        await expect(faixasDe(page, nome).nth(i).getByLabel("Fim")).toHaveValue(fim);
      }
    await expect(faixasDe(page, "Domingo")).toHaveCount(0);
    const { settings } = originais;
    await expect(page.getByLabel("Antecedência mínima (horas)")).toHaveValue(
      String(settings.booking_min_notice_hours),
    );
    await expect(page.getByLabel("Reagendar até (horas antes)")).toHaveValue(
      String(settings.reschedule_deadline_hours),
    );
    await expect(page.getByLabel("Intervalo entre horários")).toHaveValue(
      String(settings.slot_step_minutes),
    );
  });

  test("saving shows disponibilidade salva", async ({ browser }) => {
    const page = await abrir(browser, REGRAS);
    await preencherDia(page, "Sábado", [["08:00", "11:00"]]);
    await page.getByLabel("Reagendar até (horas antes)").fill("48");
    await salvarRegras(page);
    await regrasSalvas(page);
    const gravadas = await regrasDoBanco();
    expect(gravadas.settings.reschedule_deadline_hours).toBe(48);
    expect(gravadas.faixas).toHaveLength(originais.faixas.length + 1);
    // O cartão do menu e o formulário mostram o que foi salvo.
    const cartao = page.locator("[data-menu-lateral] [data-disponibilidade]");
    await expect(cartao).toContainText("Sáb · 08:00 às 11:00");
    await expect(cartao).toContainText("Reagendar até 48 h antes");
    await expect(faixasDe(page, "Sábado")).toHaveCount(1);
  });

  test("the site offers only the new times", async ({ browser }) => {
    const terca = diasAte(2);
    const page = await abrir(browser, REGRAS);
    expect((await horariosDoSite(page)).get(dataLocal(terca))).toEqual(
      inicios(terca, SEG_A_SEX, originais.settings.slot_step_minutes),
    );
    const novas: Faixa[] = [
      ["09:00", "11:30"],
      ["15:00", "16:30"],
    ];
    await preencherDia(page, "Terça", novas);
    await page.getByLabel("Intervalo entre horários").selectOption("45");
    await page.getByLabel("Antecedência mínima (horas)").fill("168");
    await salvarRegras(page);
    await regrasSalvas(page);
    const site = await horariosDoSite(page);
    expect(site.get(dataLocal(terca))).toEqual(inicios(terca, novas, 45));
    const primeiro = [...site.values()].flat().sort()[0];
    expect(new Date(primeiro).getTime()).toBeGreaterThanOrEqual(
      Date.now() + 168 * 3_600_000 - 60_000,
    );
    // E na página que o paciente vê: a adaptação dura 60 minutos.
    const visita = await page.context().newPage();
    await visita.goto("/agendar?tipo=adaptacao");
    await visita.getByRole("button", { name: "Continuar" }).click();
    const rotulo = new Intl.DateTimeFormat("pt-BR", {
      timeZone: "UTC",
      weekday: "long",
      day: "numeric",
      month: "long",
    }).format(new Date(`${dataLocal(terca)}T12:00:00Z`));
    await visita
      .getByRole("group", { name: "Dias com horário livre" })
      .getByRole("button", { name: new RegExp(rotulo, "i") })
      .click();
    await expect(
      visita.getByRole("group", { name: /^Horários de / }).getByRole("button"),
    ).toHaveText(["09:00", "09:45", "10:30", "15:00"]);
  });

  test("appointments outside the new hours stay and are listed", async ({ browser }) => {
    const terca = diasAte(2);
    const fora = await agendamento({ dias: terca, hora: "08:00", minutos: 40 });
    const dentro = await agendamento({ dias: terca, hora: "09:00", minutos: 40 });
    const cancelado = await agendamento({ dias: terca, hora: "17:00", status: "cancelado" });
    const page = await abrir(browser, REGRAS);
    await preencherDia(page, "Terça", [["09:00", "12:00"]]);
    await salvarRegras(page);
    await regrasSalvas(page);
    await expect(
      page.getByText("1 agendamento futuro ficou fora do novo horário. Ele continua marcado."),
    ).toBeVisible();
    expect(await statusNoBanco(fora.id)).toBe("pendente");
    await page.getByRole("link", { name: "Ver na lista" }).click();
    const lista = page.getByRole("list", { name: "Agendamentos" });
    const linha = (a: AgendamentoDeTeste) => lista.getByRole("link", { name: new RegExp(a.nome) });
    await expect(linha(fora)).toBeVisible();
    await expect(linha(dentro)).toHaveCount(0);
    await expect(linha(cancelado)).toHaveCount(0);
  });

  test("an inverted range changes nothing in the database", async ({ browser }) => {
    const page = await abrir(browser, REGRAS);
    const fim = faixasDe(page, "Terça").first().getByLabel("Fim");
    await fim.fill("07:00");
    await page.getByLabel("Antecedência mínima (horas)").fill("5");
    await salvarRegras(page);
    await expect(fim).toHaveAccessibleDescription(/O fim precisa ser depois do início\./);
    await expect(fim).toHaveValue("07:00");
    await expect(page.getByLabel("Antecedência mínima (horas)")).toHaveValue("5");
    expect(await regrasDoBanco()).toEqual(originais);
  });

  test("a day without ranges has no times on the site", async ({ browser }) => {
    const quarta = diasAte(3);
    const page = await abrir(browser, REGRAS);
    expect((await horariosDoSite(page)).get(dataLocal(quarta))?.length).toBeGreaterThan(0);
    await preencherDia(page, "Quarta", []);
    await salvarRegras(page);
    await regrasSalvas(page);
    const site = await horariosDoSite(page);
    expect(
      [...site.keys()].filter((data) => localWeekday(data) === 3 && site.get(data)?.length),
    ).toEqual([]);
    expect(site.get(addDays(dataLocal(quarta), 1))?.length).toBeGreaterThan(0);
  });
});
