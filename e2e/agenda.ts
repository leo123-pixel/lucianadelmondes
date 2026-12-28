import type { TestInfo } from "@playwright/test";
import { serviceClient } from "./db";

/**
 * Apoio aos e2e da agenda no banco (E5b): agendar pelo book_appointment como o site, ler o
 * que ficou e limpar, com dias e WhatsApps próprios de cada teste e repetição.
 */

export type Resultado = { status: string };

/**
 * Um dia por repetição, longe do horizonte da agenda (para não tirar horário dos outros
 * testes) e um ano por teste: as repetições em paralelo nunca pedem o mesmo dia.
 */
export function diaDoTeste(ano: number, testInfo: TestInfo) {
  const dia = new Date(Date.UTC(ano, 0, 1 + testInfo.repeatEachIndex));
  return dia.toISOString().slice(0, 10);
}

/** WhatsApps só deste teste e desta repetição (prefixo 6798, fora do de `testWhatsapp`). */
export function whatsappsDoTeste(teste: number, testInfo: TestInfo, quantos: number) {
  const repeticao = String(testInfo.repeatEachIndex).padStart(3, "0");
  return Array.from(
    { length: quantos },
    (_, i) => `6798${teste}${repeticao}${String(i).padStart(3, "0")}`,
  );
}

export async function tipoAvaliacao() {
  const { data, error } = await serviceClient()
    .from("appointment_types")
    .select("id")
    .eq("slug", "avaliacao-auditiva")
    .single();
  if (error) throw error;
  return data.id;
}

export function agendar(tipoId: string, inicio: string, whatsapp: string, hash: string) {
  return serviceClient().rpc("book_appointment", {
    p_type_id: tipoId,
    p_modality: "presencial",
    p_starts_at: inicio,
    p_name: `Corrida ${whatsapp}`,
    p_whatsapp: whatsapp,
    p_email: `corrida-${whatsapp}@teste.local`,
    p_consent_at: new Date().toISOString(),
    p_consent_version: "e2e",
    p_interest_model_id: null as unknown as string,
    p_source: "agendar",
    p_utm: {},
    p_reschedule_hash: `corrida-r-${hash}`,
    p_cancel_hash: `corrida-c-${hash}`,
  });
}

/** Agendamentos não cancelados que cruzam [de, ate). */
export async function ativosEntre(de: string, ate: string) {
  const { data, error } = await serviceClient()
    .from("appointments")
    .select("id, starts_at")
    .neq("status", "cancelado")
    .lt("starts_at", ate)
    .gt("ends_at", de);
  if (error) throw error;
  return data;
}

export async function limpar(whatsapps: string[]) {
  const db = serviceClient();
  const { data: pacientes } = await db.from("patients").select("id").in("whatsapp", whatsapps);
  const ids = (pacientes ?? []).map((p) => p.id);
  if (ids.length) {
    await db.from("appointments").delete().in("patient_id", ids);
    await db.from("patients").delete().in("id", ids);
  }
}
