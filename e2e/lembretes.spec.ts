import { expect, type APIRequestContext, test } from "@playwright/test";
import {
  addDays,
  formatLongDateTime,
  formatTime,
  localDate,
  localToUtc,
} from "../src/lib/booking/timezone";
import { env, serviceClient, testWhatsapp } from "./db";
import { apagarBuscas, buscar, esperar, ler, testEmail, testWord } from "./mailpit";

const ROTA = "/api/cron/lembretes";
const TIPO = "avaliacao-auditiva";
const TIPO_NOME = "Avaliação auditiva";
const DURACAO = 40 * 60_000;

type Criado = {
  appointmentId: string;
  patientId: string;
  email: string;
  name: string;
  startsAt: string;
};

/**
 * Só este arquivo chama a rota: em série, nenhuma chamada de um teste marca o agendamento
 * de outro. Os demais arquivos rodam em paralelo e gravam na agenda ao mesmo tempo, então
 * cada teste confere só os seus agendamentos, nunca o total que a rota devolve.
 */
test.describe.configure({ mode: "serial" });

const amanha = () => addDays(localDate(new Date()), 1);

/**
 * Grava direto no banco um paciente com e-mail único e um agendamento no dia local dado,
 * num horário sorteado entre 00:00 e 07:00 de Campo Grande, fora do expediente que os outros
 * testes agendam. Outro teste pode ter gravado o mesmo intervalo: tenta outro horário.
 */
async function gravar(
  dia: string,
  opts: { status?: "confirmado" | "cancelado"; modality?: "presencial" | "teleconsulta" } = {},
): Promise<Criado> {
  const db = serviceClient();
  const { data: tipo, error: erroTipo } = await db
    .from("appointment_types")
    .select("id")
    .eq("slug", TIPO)
    .single();
  if (erroTipo) throw erroTipo;
  const email = testEmail("lembrete");
  const name = `Ana ${testWord()} Costa`;
  const { data: paciente, error: erroPaciente } = await db
    .from("patients")
    .insert({
      name,
      whatsapp: testWhatsapp(),
      email,
      consent_at: new Date().toISOString(),
      consent_version: "e2e",
    })
    .select("id")
    .single();
  if (erroPaciente) throw erroPaciente;
  for (let tentativa = 0; tentativa < 20; tentativa++) {
    const minutos = Math.floor(Math.random() * 84) * 5; // 00:00 a 06:55
    const hora = `${String(Math.floor(minutos / 60)).padStart(2, "0")}:${String(minutos % 60).padStart(2, "0")}`;
    const inicio = localToUtc(dia, hora);
    const { data, error } = await db
      .from("appointments")
      .insert({
        patient_id: paciente.id,
        type_id: tipo.id,
        modality: opts.modality ?? "presencial",
        starts_at: inicio.toISOString(),
        ends_at: new Date(inicio.getTime() + DURACAO).toISOString(),
        status: opts.status ?? "confirmado",
        source: "agendar",
      })
      .select("id")
      .single();
    if (error?.code === "23P01") continue; // appointments_no_overlap
    if (error) throw error;
    return {
      appointmentId: data.id,
      patientId: paciente.id,
      email,
      name,
      startsAt: inicio.toISOString(),
    };
  }
  throw new Error(`nenhum horário livre entre 00:00 e 07:00 de ${dia}`);
}

async function lembreteDe(appointmentId: string) {
  const { data, error } = await serviceClient()
    .from("appointments")
    .select("reminder_sent_at")
    .eq("id", appointmentId)
    .single();
  if (error) throw error;
  return data.reminder_sent_at;
}

async function limpar(criados: Criado[]) {
  if (criados.length === 0) return;
  const db = serviceClient();
  await db
    .from("appointments")
    .delete()
    .in(
      "id",
      criados.map((c) => c.appointmentId),
    );
  await db
    .from("patients")
    .delete()
    .in(
      "id",
      criados.map((c) => c.patientId),
    );
  await apagarBuscas(criados.map((c) => `to:${c.email}`));
}

/** A rota com o segredo do `.env.local`, lido sem imprimir. */
async function chamar(request: APIRequestContext) {
  const resposta = await request.get(ROTA, {
    headers: { Authorization: `Bearer ${env("CRON_SECRET")}` },
  });
  expect(resposta.status()).toBe(200);
  const corpo = (await resposta.json()) as { sent: unknown };
  expect(typeof corpo.sent).toBe("number");
  return corpo.sent as number;
}

const assunto = (c: Criado) => `Lembrete: ${TIPO_NOME} amanhã, às ${formatTime(c.startsAt)}`;

/** Espera um pouco e confere que nenhum e-mail chegou a este endereço. */
async function semEmail(email: string) {
  await new Promise((r) => setTimeout(r, 1500));
  expect(await buscar(`to:${email}`)).toEqual([]);
}

test.describe("lembretes", () => {
  test("lembretes route answers 401 without the secret", async ({ request }) => {
    const criados: Criado[] = [];
    try {
      const a = await gravar(amanha());
      criados.push(a);
      const segredo = env("CRON_SECRET");
      const casos: Record<string, string>[] = [
        {},
        { Authorization: `Bearer ${"x".repeat(segredo.length)}` },
        { Authorization: segredo },
        { Authorization: `Bearer ${segredo}x` },
      ];
      for (const headers of casos) {
        const resposta = await request.get(ROTA, { headers });
        expect(resposta.status()).toBe(401);
        expect(await resposta.json()).toEqual({ error: "unauthorized" });
      }
      expect(await lembreteDe(a.appointmentId)).toBeNull();
      await semEmail(a.email);
    } finally {
      await limpar(criados);
    }
  });

  test("lembretes route sends reminders for tomorrow only", async ({ request }) => {
    const criados: Criado[] = [];
    try {
      const presencial = await gravar(amanha());
      const tele = await gravar(amanha(), { modality: "teleconsulta" });
      const depois = await gravar(addDays(amanha(), 1));
      criados.push(presencial, tele, depois);

      expect(await chamar(request)).toBeGreaterThanOrEqual(2);

      const [p] = await esperar(`to:${presencial.email}`, 1);
      const mp = await ler(p!.ID);
      expect(mp.Subject).toBe(assunto(presencial));
      expect(mp.Text).toContain(formatLongDateTime(presencial.startsAt));
      expect(mp.Text).toContain("Ver no mapa");
      expect(mp.Text).toContain("Para mudar ou cancelar, fale com a clínica pelo WhatsApp.");
      expect(mp.HTML).toContain('href="https://wa.me/');
      expect(mp.Attachments).toEqual([]);

      const [t] = await esperar(`to:${tele.email}`, 1);
      const mt = await ler(t!.ID);
      expect(mt.Subject).toBe(assunto(tele));
      expect(mt.Text).toContain(
        "Antes do horário, a clínica envia pelo WhatsApp o link da chamada.",
      );
      expect(mt.Text).not.toContain("Ver no mapa");

      // Depois de amanhã: nem e-mail nem marca.
      expect(await lembreteDe(depois.appointmentId)).toBeNull();
      await semEmail(depois.email);
    } finally {
      await limpar(criados);
    }
  });

  test("lembretes route marks reminder_sent_at", async ({ request }) => {
    const criados: Criado[] = [];
    try {
      const a = await gravar(amanha());
      criados.push(a);
      expect(await lembreteDe(a.appointmentId)).toBeNull();
      const antes = Date.now();
      await chamar(request);
      const depois = Date.now();
      const marca = await lembreteDe(a.appointmentId);
      expect(marca).not.toBeNull();
      // O relógio do banco e o do teste são o mesmo computador; 2 s de folga.
      expect(new Date(marca!).getTime()).toBeGreaterThanOrEqual(antes - 2000);
      expect(new Date(marca!).getTime()).toBeLessThanOrEqual(depois + 2000);
      await esperar(`to:${a.email}`, 1);
    } finally {
      await limpar(criados);
    }
  });

  test("lembretes route sends one reminder per appointment across overlapping calls", async ({
    request,
  }) => {
    const criados: Criado[] = [];
    try {
      const a = await gravar(amanha());
      const b = await gravar(amanha(), { modality: "teleconsulta" });
      criados.push(a, b);
      // Duas rodadas ao mesmo tempo e uma terceira depois.
      await Promise.all([chamar(request), chamar(request)]);
      await chamar(request);
      await new Promise((r) => setTimeout(r, 1500));
      for (const c of [a, b]) {
        const mensagens = await esperar(`to:${c.email}`, 1);
        expect(mensagens.map((m) => m.Subject)).toEqual([assunto(c)]);
        expect(await lembreteDe(c.appointmentId)).not.toBeNull();
      }
    } finally {
      await limpar(criados);
    }
  });

  test("lembretes route skips a cancelled appointment", async ({ request }) => {
    const criados: Criado[] = [];
    try {
      const confirmado = await gravar(amanha());
      const cancelado = await gravar(amanha(), { status: "cancelado" });
      criados.push(confirmado, cancelado);
      await chamar(request);
      await esperar(`to:${confirmado.email}`, 1);
      expect(await lembreteDe(cancelado.appointmentId)).toBeNull();
      await semEmail(cancelado.email);
    } finally {
      await limpar(criados);
    }
  });
});
