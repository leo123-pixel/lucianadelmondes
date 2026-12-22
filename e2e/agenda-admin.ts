import { type Browser, expect, type Page } from "@playwright/test";
import { addDays, localDate, localToUtc } from "../src/lib/booking/timezone";
import type { Database } from "../src/lib/supabase/types";
import { apagarContas, type ContaDeTeste, criarConta, entrar } from "./admin";
import { serviceClient, testWhatsapp } from "./db";

/** Dados dos e2e da agenda do painel (E8): agendamentos postos direto no banco local. */

type Status = Database["public"]["Enums"]["appointment_status"];

export const DESKTOP = { width: 1440, height: 1000 };
export const TIPO = "avaliacao-auditiva";
const MINUTO = 60_000;

export type AgendamentoDeTeste = {
  id: string;
  nome: string;
  whatsapp: string;
  email: string | null;
  inicio: string;
};

/** A data de Campo Grande daqui a `dias` (negativo: no passado). */
export const dataLocal = (dias: number) => addDays(localDate(new Date()), dias);

/**
 * Grava um agendamento daqui a `dias`. Sem `hora`, entre 00:00 e 06:00, fora dos horários
 * do site: não tira horário dos outros testes. Um horário ocupado por outro teste é trocado.
 */
export async function criarAgendamento(opts: {
  dias: number;
  hora?: string;
  minutos?: number;
  status?: Status;
  nome?: string;
  email?: string | null;
  modalidade?: "presencial" | "teleconsulta";
  modelo?: string;
  origem?: string | null;
}): Promise<AgendamentoDeTeste> {
  const db = serviceClient();
  const nome = opts.nome ?? "Paciente Agenda";
  const whatsapp = testWhatsapp();
  const email = opts.email ?? null;
  const [tipo, modelo] = await Promise.all([
    db.from("appointment_types").select("id").eq("slug", TIPO).single(),
    opts.modelo
      ? db.from("hearing_aid_models").select("id").eq("slug", opts.modelo).single()
      : null,
  ]);
  if (tipo.error) throw tipo.error;
  const paciente = await db
    .from("patients")
    .insert({
      name: nome,
      whatsapp,
      email,
      consent_at: new Date().toISOString(),
      consent_version: "e2e",
    })
    .select("id")
    .single();
  if (paciente.error) throw paciente.error;

  for (let tentativa = 0; tentativa < 20; tentativa++) {
    const base = localToUtc(dataLocal(opts.dias), opts.hora ?? "00:00").getTime();
    const inicio = opts.hora ? base : base + Math.floor(Math.random() * 360) * MINUTO;
    const { data, error } = await db
      .from("appointments")
      .insert({
        patient_id: paciente.data.id,
        type_id: tipo.data.id,
        starts_at: new Date(inicio).toISOString(),
        ends_at: new Date(inicio + (opts.minutos ?? 1) * MINUTO).toISOString(),
        status: opts.status ?? "pendente",
        modality: opts.modalidade ?? "presencial",
        interest_model_id: modelo?.data?.id ?? null,
        source: opts.origem ?? null,
      })
      .select("id")
      .single();
    if (!error)
      return { id: data.id, nome, whatsapp, email, inicio: new Date(inicio).toISOString() };
    if (error.code !== "23P01" || opts.hora) throw error;
  }
  throw new Error("nenhum horário livre para o agendamento de teste");
}

/** Apaga os pacientes com estes WhatsApps e os agendamentos deles. */
export async function apagarPacientes(whatsapps: string[]) {
  const db = serviceClient();
  const { data, error } = await db.from("patients").select("id").in("whatsapp", whatsapps);
  if (error) throw error;
  const ids = data.map((p) => p.id);
  if (ids.length === 0) return;
  for (const resposta of [
    await db.from("appointments").delete().in("patient_id", ids),
    await db.from("patients").delete().in("id", ids),
  ])
    if (resposta.error) throw resposta.error;
}

export async function statusNoBanco(id: string) {
  const { data, error } = await serviceClient()
    .from("appointments")
    .select("status")
    .eq("id", id)
    .single();
  if (error) throw error;
  return data.status;
}

/** Os horários que o site oferece agora, por data. */
export async function horariosDoSite(page: Page): Promise<Map<string, string[]>> {
  const resposta = await page.request.get(`/api/horarios?tipo=${TIPO}`);
  expect(resposta.status()).toBe(200);
  const { days } = (await resposta.json()) as { days: { date: string; times: string[] }[] };
  return new Map(days.map((d) => [d.date, d.times.map((t) => new Date(t).toISOString())]));
}

/** Uma janela já dentro do painel, com uma conta nova. */
export async function abrirPainel(
  browser: Browser,
  opts: {
    contas: ContaDeTeste[];
    viewport?: { width: number; height: number };
    semJs?: boolean;
    papel?: "admin" | "recepcao";
  },
) {
  const conta = await criarConta({ nome: "Luciana Agenda", papel: opts.papel });
  opts.contas.push(conta);
  const contexto = await browser.newContext({
    viewport: opts.viewport ?? DESKTOP,
    deviceScaleFactor: 1,
    javaScriptEnabled: !opts.semJs,
  });
  const page = await contexto.newPage();
  await entrar(page, conta);
  return { page, conta, contexto };
}

export { apagarContas };
