import "server-only";
import { createClient } from "@/lib/supabase/server";
import { type Filtros, type Intervalo, intervalo } from "./periodo";
import { foraDasFaixas, type Regras } from "./disponibilidade";
import { type Bloqueio, naoTerminados } from "./bloqueios";
import type { StatusAgendamento } from "./status";

/*
 * Leituras do painel da agenda, com a sessão da pessoa (RLS): sem perfil, nada volta.
 * Erro do banco lança; a página mostra que não carregou.
 */

export type ClienteDoPainel = Awaited<ReturnType<typeof createClient>>;

const TEMPO_DO_BANCO = 3000;
export const prazoDoBanco = () => AbortSignal.timeout(TEMPO_DO_BANCO);

export const POR_PAGINA = 50;

export type Agendamento = {
  id: string;
  inicio: string;
  fim: string;
  status: StatusAgendamento;
  modalidade: "presencial" | "teleconsulta";
  tipo: string;
  nome: string;
  whatsapp: string;
  email: string | null;
  modelo: string | null;
  origem: string | null;
};

export type Lista = { linhas: Agendamento[]; total: number; pagina: number };

const CAMPOS =
  "id, starts_at, ends_at, status, modality, source, appointment_types!inner(name), patients!inner(name, whatsapp, email), hearing_aid_models(name)";

type Linha = {
  id: string;
  starts_at: string;
  ends_at: string;
  status: StatusAgendamento;
  modality: Agendamento["modalidade"];
  source: string | null;
  appointment_types: { name: string };
  patients: { name: string; whatsapp: string; email: string | null };
  hearing_aid_models: { name: string } | null;
};

const doBanco = (l: Linha): Agendamento => ({
  id: l.id,
  inicio: l.starts_at,
  fim: l.ends_at,
  status: l.status,
  modalidade: l.modality,
  tipo: l.appointment_types.name,
  nome: l.patients.name,
  whatsapp: l.patients.whatsapp,
  email: l.patients.email,
  modelo: l.hearing_aid_models?.name ?? null,
  origem: l.source,
});

/** Página pedida além da última. */
const FORA_DO_ALCANCE = "PGRST103";

const ultimaPagina = (total: number) => Math.max(1, Math.ceil(total / POR_PAGINA));

function consulta(
  supabase: ClienteDoPainel,
  { de, ate, ordem }: Intervalo,
  status: StatusAgendamento | null,
) {
  let q = supabase.from("appointments").select(CAMPOS, { count: "exact" });
  if (de) q = q.gte("starts_at", de.toISOString());
  if (ate) q = q.lt("starts_at", ate.toISOString());
  if (status) q = q.eq("status", status);
  return q.order("starts_at", { ascending: ordem === "crescente" }).order("id");
}

/** Os agendamentos do período e do status, 50 por página (AL-01, AC 1 a 5). */
export async function listarAgendamentos(
  filtros: Filtros,
  agora: Date,
  cliente?: ClienteDoPainel,
): Promise<Lista> {
  const supabase = cliente ?? (await createClient());

  if (filtros.fora) {
    const fora = await futurosForaDoHorario(agora, supabase);
    const pagina = Math.min(filtros.pagina, ultimaPagina(fora.length));
    const primeiro = (pagina - 1) * POR_PAGINA;
    return { linhas: fora.slice(primeiro, primeiro + POR_PAGINA), total: fora.length, pagina };
  }

  const { pagina } = filtros;
  const primeiro = (pagina - 1) * POR_PAGINA;
  const { data, error, count } = await consulta(
    supabase,
    intervalo(filtros.periodo, agora),
    filtros.status,
  )
    .range(primeiro, primeiro + POR_PAGINA - 1)
    .abortSignal(prazoDoBanco());
  if (error?.code === FORA_DO_ALCANCE && pagina > 1)
    return listarAgendamentos({ ...filtros, pagina: 1 }, agora, supabase);
  if (error) throw error;
  const total = count ?? data.length;
  // O total caiu para um múltiplo de 50 com a última página aberta: o banco devolve uma
  // lista vazia, sem erro.
  if (data.length === 0 && pagina > ultimaPagina(total))
    return listarAgendamentos({ ...filtros, pagina: ultimaPagina(total) }, agora, supabase);
  return { linhas: data.map(doBanco), total, pagina };
}

const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;
export const ehUuid = (valor: string) => UUID.test(valor);

/** O agendamento pelo id, ou `null` quando não existe. */
export async function lerAgendamento(
  id: string,
  cliente?: ClienteDoPainel,
): Promise<Agendamento | null> {
  if (!ehUuid(id)) return null;
  const supabase = cliente ?? (await createClient());
  const { data, error } = await supabase
    .from("appointments")
    .select(CAMPOS)
    .eq("id", id)
    .abortSignal(prazoDoBanco())
    .maybeSingle();
  if (error) throw error;
  return data ? doBanco(data) : null;
}

/** As faixas e as três regras gravadas (AL-03, AC 1 e 2). */
export async function lerRegras(cliente?: ClienteDoPainel): Promise<Regras> {
  const supabase = cliente ?? (await createClient());
  const [faixas, settings] = await Promise.all([
    supabase
      .from("availability_rules")
      .select("weekday, start_time, end_time")
      .order("weekday")
      .order("start_time")
      .abortSignal(prazoDoBanco()),
    supabase
      .from("settings")
      .select("booking_min_notice_hours, reschedule_deadline_hours, slot_step_minutes")
      .eq("id", 1)
      .abortSignal(prazoDoBanco())
      .single(),
  ]);
  if (faixas.error) throw faixas.error;
  if (settings.error) throw settings.error;
  return {
    faixas: faixas.data.map((f) => ({
      dia: f.weekday,
      inicio: f.start_time.slice(0, 5),
      fim: f.end_time.slice(0, 5),
    })),
    antecedencia: settings.data.booking_min_notice_hours,
    prazo: settings.data.reschedule_deadline_hours,
    passo: settings.data.slot_step_minutes,
  };
}

/** Os futuros não cancelados que não cabem nas faixas gravadas (AL-03, AC 7). */
export async function futurosForaDoHorario(
  agora: Date,
  cliente?: ClienteDoPainel,
): Promise<Agendamento[]> {
  const supabase = cliente ?? (await createClient());
  const [regras, { data, error }] = await Promise.all([
    lerRegras(supabase),
    consulta(supabase, { de: agora, ate: null, ordem: "crescente" }, null)
      .neq("status", "cancelado")
      .abortSignal(prazoDoBanco()),
  ]);
  if (error) throw error;
  return foraDasFaixas(data.map(doBanco), regras.faixas);
}

const CAMPOS_DO_BLOQUEIO = "id, starts_at, ends_at, reason";

const bloqueioDoBanco = (b: {
  id: string;
  starts_at: string;
  ends_at: string;
  reason: string | null;
}): Bloqueio => ({ id: b.id, inicio: b.starts_at, fim: b.ends_at, motivo: b.reason });

/** Os bloqueios que ainda não terminaram, em ordem de início (AL-04, AC 6). */
export async function listarBloqueios(agora: Date, cliente?: ClienteDoPainel): Promise<Bloqueio[]> {
  const supabase = cliente ?? (await createClient());
  const { data, error } = await supabase
    .from("blocks")
    .select(CAMPOS_DO_BLOQUEIO)
    .gt("ends_at", agora.toISOString())
    .order("starts_at")
    .abortSignal(prazoDoBanco());
  if (error) throw error;
  return naoTerminados(data.map(bloqueioDoBanco), agora);
}

/** Um bloqueio pelo id, ou `null` quando não existe. */
export async function lerBloqueioGravado(
  id: string,
  cliente?: ClienteDoPainel,
): Promise<Bloqueio | null> {
  if (!ehUuid(id)) return null;
  const supabase = cliente ?? (await createClient());
  const { data, error } = await supabase
    .from("blocks")
    .select(CAMPOS_DO_BLOQUEIO)
    .eq("id", id)
    .abortSignal(prazoDoBanco())
    .maybeSingle();
  if (error) throw error;
  return data ? bloqueioDoBanco(data) : null;
}

/** Os não cancelados que tocam o período, mesmo os que começam antes dele (AL-04, AC 5). */
export async function agendamentosNoPeriodo(
  { inicio, fim }: Pick<Bloqueio, "inicio" | "fim">,
  cliente?: ClienteDoPainel,
): Promise<Agendamento[]> {
  const supabase = cliente ?? (await createClient());
  const { data, error } = await consulta(
    supabase,
    { de: null, ate: new Date(fim), ordem: "crescente" },
    null,
  )
    .gt("ends_at", new Date(inicio).toISOString())
    .neq("status", "cancelado")
    .abortSignal(prazoDoBanco());
  if (error) throw error;
  return data.map(doBanco);
}
