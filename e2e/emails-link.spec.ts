import { expect, type Page, test } from "@playwright/test";
import { hashBookingToken } from "../src/lib/booking/tokens";
import { formatLongDateTime, formatTime } from "../src/lib/booking/timezone";
import { bookWithLinks, env, serviceClient, testWhatsapp } from "./db";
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

const TIPO = "avaliacao-auditiva";
const TIPO_NOME = "Avaliação auditiva";
const HORA = 60 * 60_000;
const SEM_EMAIL = "Não conseguimos enviar o e-mail agora. A clínica confirma pelo WhatsApp.";

const link = (token: string) => `/agendamento/${token}`;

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

async function diasLivres(page: Page) {
  const resposta = await page.request.get(`/api/horarios?tipo=${TIPO}`);
  expect(resposta.status()).toBe(200);
  return ((await resposta.json()) as Dias).days;
}

type Paciente = { name: string; palavra: string; whatsapp: string; email: string };

function novoPaciente(): Paciente {
  const palavra = testWord();
  return {
    name: `Joana ${palavra} Souza`,
    palavra,
    whatsapp: testWhatsapp(),
    email: testEmail("link"),
  };
}

/**
 * Um agendamento gravado direto no banco, como o site grava, a mais de 26 horas (fora do
 * prazo de 24 horas para mudar). Não teve e-mail de confirmação.
 */
async function agendar(page: Page, p: Paciente) {
  const limite = Date.now() + 26 * HORA;
  const instantes = (await diasLivres(page))
    .flatMap((d) => d.times)
    .filter((t) => new Date(t).getTime() > limite);
  return bookWithLinks({
    typeSlug: TIPO,
    modality: "presencial",
    instantes,
    whatsapp: p.whatsapp,
    name: p.name,
    email: p.email,
  });
}

/** Escolhe um dia e um horário ao acaso na página de reagendar e devolve o instante. */
async function escolherNovo(page: Page) {
  const dias = page.getByRole("group", { name: "Dias com horário livre" }).getByRole("button");
  await expect(dias.first()).toBeVisible();
  await sortear(await dias.all()).click();
  const grupo = page.getByRole("group", { name: /^Horários de / });
  const rotulo = ((await grupo.getAttribute("aria-label")) ?? "").replace("Horários de ", "");
  const hora = sortear(await grupo.getByRole("button").all());
  const texto = (await hora.textContent()) ?? "";
  await hora.click();
  for (const d of await diasLivres(page)) {
    if (rotuloDoDia(d.date) !== rotulo) continue;
    const t = d.times.find((x) => formatTime(x) === texto);
    if (t) return t;
  }
  throw new Error(`horário ${rotulo} ${texto} não está na API`);
}

/** Reagenda pelo link do e-mail e devolve o novo instante. */
async function reagendar(page: Page, token: string) {
  await page.goto(link(token));
  const novo = await escolherNovo(page);
  await page.getByRole("button", { name: "Confirmar novo horário" }).click();
  await expect(page.getByRole("heading", { level: 2, name: "Horário alterado" })).toBeVisible();
  await expect(page.getByText(SEM_EMAIL)).toHaveCount(0);
  return novo;
}

async function cancelar(page: Page, token: string) {
  await page.goto(link(token));
  await page.getByRole("button", { name: "Cancelar agendamento" }).click();
  await page.getByRole("button", { name: "Sim, cancelar" }).click();
  await expect(
    page.getByRole("heading", { level: 2, name: "Agendamento cancelado" }),
  ).toBeVisible();
  await expect(page.getByText(SEM_EMAIL)).toHaveCount(0);
}

/**
 * Os e-mails de mudança na caixa do paciente. O filtro do assunto deixa de fora o lembrete
 * que o e2e do cron (em paralelo) pode mandar a um agendamento de amanhã.
 */
const alterados = (p: Paciente) => `to:${p.email} subject:"Horário alterado"`;
const cancelados = (p: Paciente) => `to:${p.email} subject:"Agendamento cancelado"`;

async function limpar(p: Paciente, avisos: string) {
  const db = serviceClient();
  const { data } = await db.from("patients").select("id").eq("whatsapp", p.whatsapp);
  const ids = (data ?? []).map((x) => x.id);
  if (ids.length) {
    await db.from("appointments").delete().in("patient_id", ids);
    await db.from("patients").delete().in("id", ids);
  }
  await apagarBuscas([`to:${p.email}`, `to:${avisos} ${p.palavra}`]);
}

async function enderecoDaClinica() {
  const { data, error } = await serviceClient().from("public_settings").select("*").single();
  if (error) throw error;
  return `${data.address_street}, ${data.address_number}, ${data.address_district}, ${data.address_city}/${data.address_state}`;
}

test.describe("emails link", () => {
  test("emails reschedule by link sends the new times links and ics", async ({ page }) => {
    const p = novoPaciente();
    const avisos = await enderecoDosAvisos();
    try {
      const agendado = await agendar(page, p);
      const novo = await reagendar(page, agendado.rescheduleToken);

      const [resumo] = await esperar(alterados(p), 1);
      const mensagem = await ler(resumo!.ID);
      expect(mensagem.Subject).toBe(`Horário alterado: ${TIPO_NOME}, ${formatLongDateTime(novo)}`);
      // Uma linha por item: sem \r, espaços no fim e linhas em branco.
      const texto = mensagem.Text.replace(/\r/g, "")
        .replace(/[ \t]+\n/g, "\n")
        .replace(/\n+/g, "\n");
      expect(texto).toContain(`Dia e horário anterior\n${formatLongDateTime(agendado.startsAt)}`);
      expect(texto).toContain(`Novo dia e horário\n${formatLongDateTime(novo)}`);
      const endereco = await enderecoDaClinica();
      expect(texto).toContain(endereco);
      expect(linksDe(mensagem.HTML, "Ver no mapa")).toEqual([
        `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(endereco)}`,
      ]);

      // Os links novos levam os tokens gravados no reagendamento, não os antigos.
      const site = env("NEXT_PUBLIC_SITE_URL").replace(/\/+$/, "");
      const prefixo = `${site}/agendamento/`;
      const [linkReagendar] = linksDe(mensagem.HTML, "Reagendar");
      const [linkCancelar] = linksDe(mensagem.HTML, "Cancelar");
      expect(linkReagendar?.startsWith(prefixo)).toBe(true);
      expect(linkCancelar?.startsWith(prefixo)).toBe(true);
      const { data: tokens } = await serviceClient()
        .from("booking_tokens")
        .select("purpose, token_hash, used_at")
        .eq("appointment_id", agendado.appointmentId)
        .is("used_at", null);
      const validos = Object.fromEntries((tokens ?? []).map((t) => [t.purpose, t.token_hash]));
      const novoReagendar = linkReagendar!.slice(prefixo.length);
      const novoCancelar = linkCancelar!.slice(prefixo.length);
      expect(hashBookingToken(novoReagendar)).toBe(validos.reschedule);
      expect(hashBookingToken(novoCancelar)).toBe(validos.cancel);
      expect(novoReagendar).not.toBe(agendado.rescheduleToken);
      expect(novoCancelar).not.toBe(agendado.cancelToken);

      expect(mensagem.Attachments.map((a) => a.FileName)).toEqual(["agendamento.ics"]);
      const ics = await anexo(mensagem.ID, mensagem.Attachments[0]!.PartID);
      expect(campoIcs(ics, "DTSTART")).toBe(utcIcs(novo));

      // O link "Reagendar" novo abre a página de reagendar com o horário novo.
      await page.goto(new URL(linkReagendar!).pathname);
      await expect(page.getByRole("region", { name: "Seu agendamento" })).toContainText(
        formatLongDateTime(novo),
      );
    } finally {
      await limpar(p, avisos);
    }
  });

  test("emails reschedule ics keeps the uid with sequence 1", async ({ page }) => {
    const p = novoPaciente();
    const avisos = await enderecoDosAvisos();
    try {
      const agendado = await agendar(page, p);
      const novo = await reagendar(page, agendado.rescheduleToken);
      const { data: gravado, error } = await serviceClient()
        .from("appointments")
        .select("starts_at, ends_at")
        .eq("id", agendado.appointmentId)
        .single();
      if (error) throw error;
      expect(new Date(gravado.starts_at).toISOString()).toBe(novo);

      const [resumo] = await esperar(alterados(p), 1);
      const mensagem = await ler(resumo!.ID);
      const ics = await anexo(mensagem.ID, mensagem.Attachments[0]!.PartID);
      // O UID da confirmação (`<id do agendamento>@...`), agora com SEQUENCE 1.
      expect(campoIcs(ics, "UID")).toBe(`${agendado.appointmentId}@plenitudecentroauditivo.com.br`);
      expect(campoIcs(ics, "SEQUENCE")).toBe("1");
      expect(campoIcs(ics, "DTSTART")).toBe(utcIcs(gravado.starts_at));
      expect(campoIcs(ics, "DTEND")).toBe(utcIcs(gravado.ends_at));
    } finally {
      await limpar(p, avisos);
    }
  });

  test("emails reschedule by link sends the clinic notice", async ({ page }) => {
    const p = novoPaciente();
    const avisos = await enderecoDosAvisos();
    try {
      const agendado = await agendar(page, p);
      const novo = await reagendar(page, agendado.rescheduleToken);
      const [resumo] = await esperar(`to:${avisos} ${p.palavra}`, 1);
      const aviso = await ler(resumo!.ID);
      expect(aviso.To.map((t) => t.Address)).toEqual([avisos]);
      expect(aviso.Subject).toBe(
        `Agendamento remarcado: ${TIPO_NOME}, ${formatLongDateTime(novo)}`,
      );
      expect(aviso.Text).toContain(`Horário anterior: ${formatLongDateTime(agendado.startsAt)}`);
      expect(aviso.Text).toContain(`Novo horário: ${formatLongDateTime(novo)}`);
      expect(aviso.Text).toContain(`Nome: ${p.name}`);
      expect(aviso.Text).toContain(`WhatsApp: ${p.whatsapp}`);
      expect(aviso.Text).not.toContain("O e-mail ao paciente não foi enviado.");
    } finally {
      await limpar(p, avisos);
    }
  });

  test("emails cancel by link sends the cancellation without attachment", async ({ page }) => {
    const p = novoPaciente();
    const avisos = await enderecoDosAvisos();
    try {
      const agendado = await agendar(page, p);
      await cancelar(page, agendado.cancelToken);
      const [resumo] = await esperar(cancelados(p), 1);
      const mensagem = await ler(resumo!.ID);
      expect(mensagem.Subject).toBe(
        `Agendamento cancelado: ${TIPO_NOME}, ${formatLongDateTime(agendado.startsAt)}`,
      );
      expect(mensagem.Text).toContain("Seu agendamento foi cancelado.");
      const site = env("NEXT_PUBLIC_SITE_URL").replace(/\/+$/, "");
      expect(linksDe(mensagem.HTML, "Agendar outro horário")).toEqual([`${site}/agendar`]);
      expect(mensagem.Attachments).toEqual([]);
      expect(resumo!.Attachments).toBe(0);
    } finally {
      await limpar(p, avisos);
    }
  });

  test("emails cancel by link sends the clinic notice", async ({ page }) => {
    const p = novoPaciente();
    const avisos = await enderecoDosAvisos();
    try {
      const agendado = await agendar(page, p);
      await cancelar(page, agendado.cancelToken);
      const [resumo] = await esperar(`to:${avisos} ${p.palavra}`, 1);
      const aviso = await ler(resumo!.ID);
      expect(aviso.To.map((t) => t.Address)).toEqual([avisos]);
      expect(aviso.Subject).toBe(
        `Agendamento cancelado pelo paciente: ${TIPO_NOME}, ${formatLongDateTime(agendado.startsAt)}`,
      );
      expect(aviso.Text).toContain(`Data e horário: ${formatLongDateTime(agendado.startsAt)}`);
      expect(aviso.Text).toContain(`Nome: ${p.name}`);
      expect(aviso.Text).toContain(`WhatsApp: ${p.whatsapp}`);
      expect(aviso.Text).not.toContain("O e-mail ao paciente não foi enviado.");
    } finally {
      await limpar(p, avisos);
    }
  });
});
