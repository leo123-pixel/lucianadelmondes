import { expect, type Page, test } from "@playwright/test";
import { hashBookingToken } from "../src/lib/booking/tokens";
import { formatLongDateTime, formatTime } from "../src/lib/booking/timezone";
import { env, serviceClient, testIp, testWhatsapp } from "./db";
import {
  anexo,
  apagarBuscas,
  campoIcs,
  enderecoDosAvisos,
  esperar,
  ler,
  linksDe,
  testEmail,
  testWord,
} from "./mailpit";

type Dias = { days: { date: string; times: string[] }[] };

const HORA = 60 * 60_000;
const ENVIADO = (email: string) =>
  `Enviamos a confirmação para ${email}, com os links para reagendar ou cancelar.`;

const rotuloDoDia = (date: string) =>
  new Intl.DateTimeFormat("pt-BR", {
    timeZone: "UTC",
    weekday: "long",
    day: "numeric",
    month: "long",
  }).format(new Date(`${date}T12:00:00Z`));

const sortear = <T>(lista: T[]) => lista[Math.floor(Math.random() * lista.length)] as T;

/** `2027-01-04T20:00:00.000Z` como o `.ics` escreve: `20270104T200000Z`. */
const utcIcs = (iso: string) => new Date(iso).toISOString().replace(/[-:]/g, "").slice(0, 15) + "Z";

/**
 * Um horário livre a mais de 26 horas (fora do prazo de 24 horas do link), lido na API:
 * o dia e o horário como a tela os mostra.
 */
async function horarioForaDoPrazo(page: Page, tipo: string) {
  const resposta = await page.request.get(`/api/horarios?tipo=${tipo}`);
  expect(resposta.status()).toBe(200);
  const limite = Date.now() + 26 * HORA;
  const opcoes = ((await resposta.json()) as Dias).days.flatMap((d) =>
    d.times.filter((t) => new Date(t).getTime() > limite).map((t) => ({ date: d.date, t })),
  );
  if (opcoes.length === 0) throw new Error("sem horário livre fora do prazo na agenda local");
  return sortear(opcoes);
}

type Paciente = { name: string; whatsapp: string; email: string };

/** Agenda pelo `/agendar` (presencial) e devolve o instante marcado. */
async function agendarPeloSite(page: Page, caminho: string, tipo: string, p: Paciente) {
  await page.goto(caminho);
  await page.getByRole("button", { name: "Continuar" }).click();
  if (tipo === "avaliacao-auditiva") {
    await page.getByRole("radio", { name: /Presencial/ }).check();
    await page.getByRole("button", { name: "Continuar" }).click();
  }
  const { date, t } = await horarioForaDoPrazo(page, tipo);
  const rotulo = rotuloDoDia(date);
  await page
    .getByRole("group", { name: "Dias com horário livre" })
    .getByRole("button", { name: rotulo })
    .click();
  await page
    .getByRole("group", { name: `Horários de ${rotulo}` })
    .getByRole("button", { name: formatTime(t), exact: true })
    .click();
  await page.getByRole("button", { name: "Continuar" }).click();
  await page.getByRole("textbox", { name: "Nome" }).fill(p.name);
  await page.getByRole("textbox", { name: "WhatsApp" }).fill(p.whatsapp);
  await page.getByRole("textbox", { name: "E-mail" }).fill(p.email);
  await page.getByRole("checkbox", { name: "Li e aceito a Política de privacidade" }).check();
  await page.getByRole("button", { name: "Confirmar agendamento" }).click();
  await expect(
    page.getByRole("heading", { level: 2, name: "Agendamento confirmado" }),
  ).toBeVisible();
  return t;
}

/** O agendamento gravado do paciente. */
async function agendamentoDe(whatsapp: string) {
  const db = serviceClient();
  const { data: paciente, error } = await db
    .from("patients")
    .select("id")
    .eq("whatsapp", whatsapp)
    .single();
  if (error) throw error;
  const { data, error: erro } = await db
    .from("appointments")
    .select("id, starts_at, ends_at")
    .eq("patient_id", paciente.id)
    .single();
  if (erro) throw erro;
  return data;
}

async function limpar(p: Paciente, avisos: string) {
  const db = serviceClient();
  const { data } = await db.from("patients").select("id").eq("whatsapp", p.whatsapp);
  const ids = (data ?? []).map((x) => x.id);
  if (ids.length) {
    await db.from("appointments").delete().in("patient_id", ids);
    await db.from("patients").delete().in("id", ids);
  }
  await apagarBuscas([`to:${p.email}`, `to:${avisos} ${p.name.split(" ")[1]}`]);
}

/**
 * As confirmações na caixa do paciente. O filtro do assunto deixa de fora o lembrete que o
 * e2e do cron (em paralelo) pode mandar a um agendamento de amanhã.
 */
const confirmacoes = (p: Paciente) => `to:${p.email} subject:"Agendamento confirmado"`;

function novoPaciente(): Paciente {
  return {
    name: `Maria ${testWord()} Silva`,
    whatsapp: testWhatsapp(),
    email: testEmail("agendar"),
  };
}

const TIPO = "avaliacao-auditiva";
const TIPO_NOME = "Avaliação auditiva";

test.describe("emails agendar", () => {
  // Um IP por teste: o limite de 5 envios por hora conta por IP, e o worker roda vários.
  test.beforeEach(async ({ page }) => {
    await page.setExtraHTTPHeaders({ "x-forwarded-for": testIp() });
  });

  test("emails booking from agendar leaves the confirmation in Mailpit", async ({ page }) => {
    const p = novoPaciente();
    const avisos = await enderecoDosAvisos();
    try {
      await agendarPeloSite(page, `/agendar?tipo=${TIPO}`, TIPO, p);
      const [resumo] = await esperar(confirmacoes(p), 1);
      const mensagem = await ler(resumo!.ID);
      const remetente = /<([^>]+)>/.exec(env("EMAIL_FROM"))?.[1] ?? env("EMAIL_FROM");
      expect(mensagem.From.Address).toBe(remetente);
      expect(mensagem.To.map((t) => t.Address)).toEqual([p.email]);
      const { data: s } = await serviceClient().from("settings").select("email").single();
      expect(mensagem.ReplyTo.map((r) => r.Address)).toEqual([s?.email]);
      expect(mensagem.HTML).toContain('lang="pt-BR"');
      expect(mensagem.Text).toContain("Olá, Maria.");
      expect(mensagem.Text).toContain(
        "Plenitude Centro Auditivo · CNPJ 66.299.768/0001-16 · Luciana Delmondes, Fonoaudióloga",
      );
    } finally {
      await limpar(p, avisos);
    }
  });

  test("emails booking from agendar sends one confirmation with the subject", async ({ page }) => {
    const p = novoPaciente();
    const avisos = await enderecoDosAvisos();
    try {
      const instante = await agendarPeloSite(page, `/agendar?tipo=${TIPO}`, TIPO, p);
      const gravado = await agendamentoDe(p.whatsapp);
      expect(new Date(gravado.starts_at).toISOString()).toBe(instante);
      const mensagens = await esperar(confirmacoes(p), 1);
      expect(mensagens.map((m) => m.Subject)).toEqual([
        `Agendamento confirmado: ${TIPO_NOME}, ${formatLongDateTime(instante)}`,
      ]);
      // Nenhum segundo e-mail chega depois do primeiro.
      await page.waitForTimeout(1500);
      await esperar(confirmacoes(p), 1, 1000);
    } finally {
      await limpar(p, avisos);
    }
  });

  test("emails confirmation reagendar link opens the reschedule page", async ({ page }) => {
    const p = novoPaciente();
    const avisos = await enderecoDosAvisos();
    try {
      const instante = await agendarPeloSite(page, `/agendar?tipo=${TIPO}`, TIPO, p);
      const gravado = await agendamentoDe(p.whatsapp);
      const [resumo] = await esperar(confirmacoes(p), 1);
      const mensagem = await ler(resumo!.ID);

      const site = env("NEXT_PUBLIC_SITE_URL").replace(/\/+$/, "");
      const [reagendar] = linksDe(mensagem.HTML, "Reagendar");
      const [cancelar] = linksDe(mensagem.HTML, "Cancelar");
      expect(reagendar).toMatch(new RegExp(`^${site}/agendamento/[^/]+$`));
      expect(cancelar).toMatch(new RegExp(`^${site}/agendamento/[^/]+$`));
      const tokenReagendar = reagendar!.slice(`${site}/agendamento/`.length);
      const tokenCancelar = cancelar!.slice(`${site}/agendamento/`.length);
      const { data: tokens } = await serviceClient()
        .from("booking_tokens")
        .select("purpose, token_hash")
        .eq("appointment_id", gravado.id);
      const hashes = Object.fromEntries((tokens ?? []).map((t) => [t.purpose, t.token_hash]));
      expect(hashBookingToken(tokenReagendar)).toBe(hashes.reschedule);
      expect(hashBookingToken(tokenCancelar)).toBe(hashes.cancel);

      const { data: s } = await serviceClient()
        .from("settings")
        .select("reschedule_deadline_hours")
        .single();
      expect(mensagem.Text).toContain(
        `Você pode reagendar ou cancelar por estes links até ${s?.reschedule_deadline_hours} horas antes do horário.`,
      );

      // O link do e-mail, aberto no servidor do teste, é a página de reagendar do E5.
      await page.goto(new URL(reagendar!).pathname);
      await expect(page.getByRole("heading", { level: 1, name: "Mudar o horário" })).toBeVisible();
      const atual = page.getByRole("region", { name: "Seu agendamento" });
      await expect(atual).toContainText(TIPO_NOME);
      await expect(atual).toContainText(formatLongDateTime(instante));
      await expect(page.getByRole("button", { name: "Confirmar novo horário" })).toBeVisible();
    } finally {
      await limpar(p, avisos);
    }
  });

  test("emails confirmation carries agendamento ics", async ({ page }) => {
    const p = novoPaciente();
    const avisos = await enderecoDosAvisos();
    try {
      await agendarPeloSite(page, `/agendar?tipo=${TIPO}`, TIPO, p);
      const gravado = await agendamentoDe(p.whatsapp);
      const [resumo] = await esperar(confirmacoes(p), 1);
      const mensagem = await ler(resumo!.ID);
      expect(mensagem.Attachments.map((a) => a.FileName)).toEqual(["agendamento.ics"]);
      expect(mensagem.Attachments[0]!.ContentType).toBe("text/calendar");
      const ics = await anexo(mensagem.ID, mensagem.Attachments[0]!.PartID);
      expect(ics.startsWith("BEGIN:VCALENDAR\r\n")).toBe(true);
      expect(campoIcs(ics, "UID")).toBe(`${gravado.id}@plenitudecentroauditivo.com.br`);
      expect(campoIcs(ics, "DTSTART")).toBe(utcIcs(gravado.starts_at));
      expect(campoIcs(ics, "DTEND")).toBe(utcIcs(gravado.ends_at));
      expect(campoIcs(ics, "SEQUENCE")).toBe("0");
      expect(campoIcs(ics, "SUMMARY")).toBe(`${TIPO_NOME} · Plenitude Centro Auditivo`);
      const { data: s } = await serviceClient().from("public_settings").select("*").single();
      expect(campoIcs(ics, "LOCATION")).toBe(
        `${s?.address_street}\\, ${s?.address_number}\\, ${s?.address_district}\\, ${s?.address_city}/${s?.address_state}`,
      );
    } finally {
      await limpar(p, avisos);
    }
  });

  test("emails booking step 5 says the confirmation was sent", async ({ page }) => {
    const p = novoPaciente();
    const avisos = await enderecoDosAvisos();
    try {
      // Pela landing: o cartão de agendamento também manda a confirmação.
      await page.goto("/lp/avaliacao-auditiva");
      const cartao = page.locator("main [data-cartao-landing]");
      const dias = cartao
        .getByRole("group", { name: "Dias com horário livre" })
        .getByRole("button");
      await expect(dias.first()).toBeVisible();
      await sortear(await dias.all()).click();
      const horas = cartao.getByRole("group", { name: /^Horários de / }).getByRole("button");
      await sortear(await horas.all()).click();
      await cartao.getByRole("textbox", { name: "Nome" }).fill(p.name);
      await cartao.getByRole("textbox", { name: "WhatsApp" }).fill(p.whatsapp);
      await cartao.getByRole("textbox", { name: "E-mail" }).fill(p.email);
      await cartao.getByRole("checkbox", { name: "Li e aceito a Política de privacidade" }).check();
      await cartao.getByRole("button", { name: "Confirmar agendamento" }).click();

      const confirmacao = cartao.locator('[data-agendamento="confirmado"]');
      await expect(confirmacao).toContainText(ENVIADO(p.email));
      await expect(confirmacao).not.toContainText("Não conseguimos enviar o e-mail agora.");
      const gravado = await agendamentoDe(p.whatsapp);
      const [resumo] = await esperar(confirmacoes(p), 1);
      expect(resumo!.Subject).toBe(
        `Agendamento confirmado: ${TIPO_NOME}, ${formatLongDateTime(gravado.starts_at)}`,
      );
    } finally {
      await limpar(p, avisos);
    }
  });

  test("emails booking sends the clinic notice to the notification address", async ({ page }) => {
    const p = novoPaciente();
    const avisos = await enderecoDosAvisos();
    const { data: modelo, error } = await serviceClient()
      .from("hearing_aid_models")
      .select("slug, name")
      .eq("is_active", true)
      .order("sort_order")
      .limit(1)
      .single();
    if (error) throw error;
    try {
      const instante = await agendarPeloSite(
        page,
        `/agendar?tipo=adaptacao&modelo=${modelo.slug}&utm_source=google&utm_campaign=avisos`,
        "adaptacao",
        p,
      );
      const palavra = p.name.split(" ")[1]!;
      const [resumo] = await esperar(`to:${avisos} ${palavra}`, 1);
      const aviso = await ler(resumo!.ID);
      expect(aviso.To.map((t) => t.Address)).toEqual([avisos]);
      expect(aviso.Subject).toBe(
        `Novo agendamento: Adaptação de aparelho, ${formatLongDateTime(instante)}`,
      );
      expect(aviso.Text).toContain(`Nome: ${p.name}`);
      expect(aviso.Text).toContain(`WhatsApp: ${p.whatsapp}`);
      expect(aviso.Text).toContain(`E-mail: ${p.email}`);
      expect(aviso.Text).toContain("Modalidade: Presencial");
      expect(aviso.Text).toContain("Origem: agendar");
      const utm = (aviso.Text.split("\n").find((l) => l.startsWith("UTM: ")) ?? "").trim();
      expect(utm.slice(5).split(", ").sort()).toEqual(["utm_campaign=avisos", "utm_source=google"]);
      expect(aviso.Text).toContain(`Modelo de interesse: ${modelo.name}`);
      expect(aviso.Text).not.toContain("O e-mail ao paciente não foi enviado.");
    } finally {
      await limpar(p, avisos);
    }
  });
});
