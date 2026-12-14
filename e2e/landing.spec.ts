import { expect, type Page, test } from "@playwright/test";
import { formatLongDateTime, formatTime } from "../src/lib/booking/timezone";
import { serviceClient, testIp, testWhatsapp } from "./db";

const LP = "/lp/avaliacao-auditiva";
type Dias = { days: { date: string; times: string[] }[] };

/** O rótulo de um dia como o cartão o lê para o leitor de tela. */
const rotuloDoDia = (date: string) =>
  new Intl.DateTimeFormat("pt-BR", {
    timeZone: "UTC",
    weekday: "long",
    day: "numeric",
    month: "long",
  }).format(new Date(`${date}T12:00:00Z`));

/** O nome do botão do dia: o texto visível ("ter 15") e a data por extenso. */
function nomeDoDia(date: string) {
  const abreviado = new Intl.DateTimeFormat("pt-BR", { timeZone: "UTC", weekday: "short" })
    .format(new Date(`${date}T12:00:00Z`))
    .replace(".", "");
  return `${abreviado} ${Number(date.slice(8))}, ${rotuloDoDia(date)}`;
}

async function diasDaAvaliacao(page: Page) {
  const resposta = await page.request.get("/api/horarios?tipo=avaliacao-auditiva");
  expect(resposta.status()).toBe(200);
  return ((await resposta.json()) as Dias).days;
}

const cartaoDe = (page: Page) => page.locator("main [data-cartao-landing]");
const diasDoCartao = (page: Page) =>
  cartaoDe(page).getByRole("group", { name: "Dias com horário livre" }).getByRole("button");
const horasDoCartao = (page: Page) =>
  cartaoDe(page)
    .getByRole("group", { name: /^Horários de / })
    .getByRole("button");

/** Apaga pacientes e agendamentos de teste. */
async function limpar(whatsapp: string) {
  const db = serviceClient();
  const { data } = await db.from("patients").select("id").eq("whatsapp", whatsapp);
  const ids = (data ?? []).map((p) => p.id);
  if (ids.length) {
    await db.from("appointments").delete().in("patient_id", ids);
    await db.from("patients").delete().in("id", ids);
  }
}

const IDENTIFICATION =
  "Plenitude Centro Auditivo · CNPJ 66.299.768/0001-16 · Luciana Delmondes, Fonoaudióloga";

test.describe("landing", () => {
  // Um IP por arquivo, para o limite de envios não juntar estes agendamentos aos de outros testes.
  test.use({ extraHTTPHeaders: { "x-forwarded-for": testIp() } });

  test.beforeEach(async ({ page }) => {
    await page.goto(LP);
  });

  test("landing has logo phone and identification without menu", async ({ page }) => {
    const header = page.getByRole("banner");
    await expect(header.locator("[data-logo]")).toBeVisible();
    await expect(header.getByRole("link", { name: "(67) 99127-2015" })).toHaveAttribute(
      "href",
      "tel:+5567991272015",
    );
    await expect(page.getByRole("navigation")).toHaveCount(0);
    await expect(page.getByRole("button", { name: /menu/i })).toHaveCount(0);
    const footer = page.getByRole("contentinfo");
    await expect(footer).toContainText(`${IDENTIFICATION} · Política de privacidade`);
    await expect(footer.getByRole("link", { name: "Política de privacidade" })).toHaveAttribute(
      "href",
      "/privacidade",
    );
  });

  // C51 do E2, que o cartão do E5 (BK-05) mantém: o cartão ainda leva a /agendar.
  test("landing scheduling card goes to agendar", async ({ page }) => {
    const cartao = cartaoDe(page);
    await expect(cartao.getByRole("heading", { name: "Escolha um horário" })).toBeVisible();
    await expect(cartao).toContainText("Avaliação · 40 min");
    await expect(cartao.getByRole("link", { name: "Ver outros dias" })).toHaveAttribute(
      "href",
      "/agendar?tipo=avaliacao-auditiva",
    );
  });

  test("landing card shows the next four days with free times", async ({ page }) => {
    const cartao = cartaoDe(page);
    await expect(
      cartao.getByRole("heading", { level: 2, name: "Escolha um horário" }),
    ).toBeVisible();
    await expect(cartao).toContainText("Avaliação · 40 min");
    const dias = (await diasDaAvaliacao(page)).slice(0, 4);
    expect(dias).toHaveLength(4);
    const botoes = diasDoCartao(page);
    await expect(botoes).toHaveCount(4);
    expect(
      await botoes.evaluateAll((els) => els.map((el) => el.getAttribute("aria-label"))),
    ).toEqual(dias.map((d) => nomeDoDia(d.date)));
    // Sem escolha, o cartão mostra os horários do primeiro dia livre.
    const primeiro = dias[0]!;
    await expect(
      cartao.getByRole("group", { name: `Horários de ${rotuloDoDia(primeiro.date)}` }),
    ).toBeVisible();
    await expect(horasDoCartao(page)).toHaveText(primeiro.times.map(formatTime));
  });

  test("landing card picking a day shows that day's times", async ({ page }) => {
    const dias = (await diasDaAvaliacao(page)).slice(0, 4);
    const escolhido = dias[1 + Math.floor(Math.random() * (dias.length - 1))]!;
    const rotulo = rotuloDoDia(escolhido.date);
    await diasDoCartao(page)
      .and(page.getByLabel(nomeDoDia(escolhido.date), { exact: true }))
      .click();
    await expect(
      cartaoDe(page).getByRole("group", { name: `Horários de ${rotulo}` }),
    ).toBeVisible();
    await expect(horasDoCartao(page)).toHaveText(escolhido.times.map(formatTime));
  });

  test("landing card asks name whatsapp email and consent", async ({ page }) => {
    const cartao = cartaoDe(page);
    await expect(cartao.getByRole("textbox", { name: "Nome" })).toBeVisible();
    await expect(cartao.getByRole("textbox", { name: "WhatsApp" })).toBeVisible();
    await expect(cartao.getByRole("textbox", { name: "E-mail" })).toBeVisible();
    await expect(
      cartao.getByRole("checkbox", { name: "Li e aceito a Política de privacidade" }),
    ).not.toBeChecked();
    await expect(cartao.getByRole("button", { name: "Confirmar agendamento" })).toBeVisible();
  });

  test("landing card links ver outros dias to agendar with the evaluation", async ({ page }) => {
    const link = cartaoDe(page).getByRole("link", { name: "Ver outros dias" });
    await expect(link).toHaveAttribute("href", "/agendar?tipo=avaliacao-auditiva");
    await link.click();
    await expect(page).toHaveURL(/\/agendar\?tipo=avaliacao-auditiva$/);
  });

  test("landing card books with source landing-avaliacao and shows the confirmation", async ({
    page,
  }) => {
    const whatsapp = testWhatsapp();
    try {
      await page.goto(`${LP}?utm_source=meta&utm_campaign=avaliacao`);
      const cartao = cartaoDe(page);
      const dias = diasDoCartao(page);
      const dia = (await dias.all())[Math.floor(Math.random() * (await dias.count()))]!;
      await dia.click();
      const horas = await horasDoCartao(page).all();
      const hora = horas[Math.floor(Math.random() * horas.length)]!;
      await hora.click();
      await cartao.getByRole("textbox", { name: "Nome" }).fill("Paciente Landing");
      await cartao.getByRole("textbox", { name: "WhatsApp" }).fill(whatsapp);
      await cartao.getByRole("textbox", { name: "E-mail" }).fill("landing@teste.local");
      await cartao.getByRole("checkbox", { name: "Li e aceito a Política de privacidade" }).check();
      await cartao.getByRole("button", { name: "Confirmar agendamento" }).click();

      const titulo = cartao.getByRole("heading", { level: 2, name: "Agendamento confirmado" });
      await expect(titulo).toBeVisible();
      await expect(titulo).toBeFocused();

      const db = serviceClient();
      const { data: s } = await db.from("public_settings").select("*").single();
      const endereco = `${s?.address_street}, ${s?.address_number}, ${s?.address_district}, ${s?.address_city}/${s?.address_state}`;
      const { data: paciente } = await db
        .from("patients")
        .select("id")
        .eq("whatsapp", whatsapp)
        .single();
      const { data: agendamentos } = await db
        .from("appointments")
        .select("starts_at, source, modality, status, utm, appointment_types(slug)")
        .eq("patient_id", paciente?.id ?? "");
      expect(agendamentos).toHaveLength(1);
      const a = agendamentos?.[0];
      const confirmacao = cartao.locator('[data-agendamento="confirmado"]');
      await expect(confirmacao).toContainText("Avaliação auditiva");
      await expect(confirmacao).toContainText("Presencial");
      await expect(confirmacao).toContainText(formatLongDateTime(a?.starts_at ?? ""));
      await expect(confirmacao).toContainText(endereco);
      await expect(confirmacao).toContainText(
        "Enviamos a confirmação para landing@teste.local, com os links para reagendar ou cancelar.",
      );
      expect(a?.source).toBe("landing-avaliacao");
      expect(a?.modality).toBe("presencial");
      expect(a?.status).toBe("confirmado");
      expect(a?.utm).toEqual({ utm_source: "meta", utm_campaign: "avaliacao" });
      expect(a?.appointment_types?.slug).toBe("avaliacao-auditiva");
    } finally {
      await limpar(whatsapp);
    }
  });

  test("landing links only to scheduling phone and privacy", async ({ page }) => {
    const hrefs = await page
      .locator("a[href]")
      .evaluateAll((links) => links.map((a) => a.getAttribute("href") ?? ""));
    expect(hrefs.length).toBeGreaterThan(0);
    const fora = hrefs.filter(
      (href) =>
        !/^\/agendar(\?|$)/.test(href) &&
        !href.startsWith("tel:") &&
        !href.startsWith("https://wa.me/") &&
        href !== "/privacidade",
    );
    expect(fora).toEqual([]);
  });

  test("landing shows the floating whatsapp button", async ({ page }) => {
    const whatsapp = page.locator("[data-whatsapp]");
    await expect(whatsapp).toHaveCount(1);
    await expect(whatsapp).toBeVisible();
    await expect(whatsapp).toHaveAccessibleName("Conversar no WhatsApp");
    await expect(whatsapp).toHaveAttribute("href", /^https:\/\/wa\.me\/5567991272015\?text=/);
  });

  test("landing last button reads agendar minha avaliação", async ({ page }) => {
    const ultimo = page.locator("main a").last();
    await expect(ultimo).toHaveText("Agendar minha avaliação");
    await expect(ultimo).toHaveAttribute("href", "/agendar?tipo=avaliacao-auditiva");
  });
});
