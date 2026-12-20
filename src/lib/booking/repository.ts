import "server-only";
import { createServiceClient } from "@/lib/supabase/service";
import type { BookingRepository } from "./book";
import type { AgendaReader, BookableType } from "./free-times";
import type { LinkDbStatus, LinkRepository, TokenRow } from "./link";
import { retryOnConflict } from "./retry";

const TIMEOUT_MS = 3000;
const timeout = () => AbortSignal.timeout(TIMEOUT_MS);

/**
 * Leitura da agenda pelo service role: o `anon` não lê agenda nem agendamentos (BK-07).
 * Só sai daqui o que o motor de horários usa; a resposta pública tem só datas e instantes.
 */
export function serviceAgendaReader(): AgendaReader {
  const supabase = createServiceClient();
  return {
    async config(typeSlug) {
      const [type, settings, rules] = await Promise.all([
        supabase
          .from("appointment_types")
          .select(
            "id, slug, name, duration_minutes, buffer_minutes, allows_presential, allows_teleconsult, is_active, bookable_online",
          )
          .eq("slug", typeSlug)
          .abortSignal(timeout())
          .maybeSingle(),
        supabase
          .from("settings")
          .select("slot_step_minutes, booking_min_notice_hours, booking_horizon_days")
          .eq("id", 1)
          .abortSignal(timeout())
          .single(),
        supabase
          .from("availability_rules")
          .select("weekday, start_time, end_time, valid_from, valid_to")
          .abortSignal(timeout()),
      ]);
      if (type.error) throw type.error;
      if (settings.error) throw settings.error;
      if (rules.error) throw rules.error;

      const t = type.data;
      const bookable: BookableType | null = t && {
        id: t.id,
        slug: t.slug,
        name: t.name,
        durationMinutes: t.duration_minutes,
        bufferMinutes: t.buffer_minutes,
        allowsPresential: t.allows_presential,
        allowsTeleconsult: t.allows_teleconsult,
        isActive: t.is_active,
        bookableOnline: t.bookable_online,
      };
      return {
        type: bookable,
        settings: {
          slotStepMinutes: settings.data.slot_step_minutes,
          minNoticeHours: settings.data.booking_min_notice_hours,
          horizonDays: settings.data.booking_horizon_days,
        },
        rules: rules.data.map((r) => ({
          weekday: r.weekday,
          startTime: r.start_time,
          endTime: r.end_time,
          validFrom: r.valid_from,
          validTo: r.valid_to,
        })),
      };
    },

    async busy(from, to) {
      const fromIso = from.toISOString();
      const toIso = to.toISOString();
      // Intervalos que cruzam [from, to): começam antes do fim e terminam depois do início.
      const [blocks, appointments, external] = await Promise.all([
        supabase
          .from("blocks")
          .select("starts_at, ends_at")
          .lt("starts_at", toIso)
          .gt("ends_at", fromIso)
          .abortSignal(timeout()),
        supabase
          .from("appointments")
          .select("starts_at, ends_at, status")
          .neq("status", "cancelado")
          .lt("starts_at", toIso)
          .gt("ends_at", fromIso)
          .abortSignal(timeout()),
        supabase
          .from("external_busy")
          .select("starts_at, ends_at")
          .lt("starts_at", toIso)
          .gt("ends_at", fromIso)
          .abortSignal(timeout()),
      ]);
      if (blocks.error) throw blocks.error;
      if (appointments.error) throw appointments.error;
      if (external.error) throw external.error;

      const range = (r: { starts_at: string; ends_at: string }) => ({
        startsAt: r.starts_at,
        endsAt: r.ends_at,
      });
      return {
        blocks: blocks.data.map(range),
        appointments: appointments.data.map((r) => ({ ...range(r), status: r.status })),
        externalBusy: external.data.map(range),
      };
    },
  };
}

/** Grava pelo `book_appointment` (só o service role executa); o modelo de interesse tem de estar ativo. */
export function serviceBookingRepository(): BookingRepository {
  const supabase = createServiceClient();
  return {
    async activeModel(slug) {
      const { data, error } = await supabase
        .from("hearing_aid_models")
        .select("id, name")
        .eq("slug", slug)
        .eq("is_active", true)
        .abortSignal(timeout())
        .maybeSingle();
      if (error) throw error;
      return data ? { id: data.id, name: data.name } : null;
    },
    async book(row) {
      // Conflito de concorrência: uma nova tentativa e, depois, "taken" (AD-046, RC-03).
      const data = await retryOnConflict(async () => {
        const { data, error } = await supabase
          .rpc("book_appointment", {
            p_type_id: row.typeId,
            p_modality: row.modality,
            p_starts_at: row.startsAt,
            p_name: row.name,
            p_whatsapp: row.whatsapp,
            p_email: row.email,
            p_consent_at: row.consentAt,
            p_consent_version: row.consentVersion,
            // O tipo gerado não marca o parâmetro como anulável; a função aceita null.
            p_interest_model_id: row.interestModelId as string,
            p_source: row.source,
            p_utm: row.utm,
            p_reschedule_hash: row.rescheduleHash,
            p_cancel_hash: row.cancelHash,
          })
          .abortSignal(timeout());
        if (error) throw error;
        return data;
      });
      const result = data as { status: string; appointment_id?: string; ends_at?: string };
      if (result.status === "taken") return { status: "taken" };
      if (result.status === "ok" && result.appointment_id && result.ends_at) {
        return {
          status: "ok",
          appointmentId: result.appointment_id,
          endsAt: new Date(result.ends_at).toISOString(),
        };
      }
      throw new Error(`book_appointment respondeu ${result.status}`);
    },
  };
}

const LINK_STATUSES: readonly LinkDbStatus[] = ["ok", "taken", "invalid", "expired", "deadline"];

function linkStatus(data: unknown): LinkDbStatus {
  const status = (data as { status?: string } | null)?.status;
  if (status && (LINK_STATUSES as readonly string[]).includes(status))
    return status as LinkDbStatus;
  throw new Error(`função do link respondeu ${String(status)}`);
}

/** O link lê o token pelo hash e muda o agendamento pelas funções do banco (BK-06). */
export function serviceLinkRepository(): LinkRepository {
  const supabase = createServiceClient();

  /**
   * Fim gravado pelo reagendamento, lido pelo token novo (a função devolve o início e o
   * `sequence`). Já gravado, uma falha aqui só deixa o fim para o domínio calcular.
   */
  async function endsAtOf(rescheduleHash: string): Promise<string | undefined> {
    const { data, error } = await supabase
      .from("booking_tokens")
      .select("appointments!inner(ends_at)")
      .eq("token_hash", rescheduleHash)
      .abortSignal(timeout())
      .maybeSingle();
    if (error || !data) {
      console.warn("reagendamento: fim não lido", error);
      return undefined;
    }
    return new Date(data.appointments.ends_at).toISOString();
  }

  return {
    async tokenByHash(hash) {
      const { data, error } = await supabase
        .from("booking_tokens")
        .select(
          "purpose, expires_at, used_at, appointments!inner(id, status, modality, starts_at, ends_at, appointment_types!inner(slug, name), patients!inner(name, email, whatsapp))",
        )
        .eq("token_hash", hash)
        .abortSignal(timeout())
        .maybeSingle();
      if (error) throw error;
      if (!data) return null;
      const a = data.appointments;
      const row: TokenRow = {
        purpose: data.purpose === "cancel" ? "cancel" : "reschedule",
        expiresAt: data.expires_at,
        usedAt: data.used_at,
        appointment: {
          id: a.id,
          status: a.status,
          modality: a.modality,
          startsAt: a.starts_at,
          endsAt: a.ends_at,
          typeSlug: a.appointment_types.slug,
          typeName: a.appointment_types.name,
        },
        // Só para o e-mail e o aviso à clínica; `readBookingLink` não o devolve (BK-06 AC 9).
        contact: {
          name: a.patients.name,
          email: a.patients.email ?? "",
          whatsapp: a.patients.whatsapp,
        },
      };
      return row;
    },
    async deadlineHours() {
      const { data, error } = await supabase
        .from("settings")
        .select("reschedule_deadline_hours")
        .eq("id", 1)
        .abortSignal(timeout())
        .single();
      if (error) throw error;
      return data.reschedule_deadline_hours;
    },
    async reschedule(hash, startsAt, rescheduleHash, cancelHash) {
      // Conflito de concorrência: uma nova tentativa e, depois, "taken" (AD-046, RC-03).
      const data = await retryOnConflict(async () => {
        const { data, error } = await supabase
          .rpc("reschedule_appointment", {
            p_token_hash: hash,
            p_starts_at: startsAt,
            p_reschedule_hash: rescheduleHash,
            p_cancel_hash: cancelHash,
          })
          .abortSignal(timeout());
        if (error) throw error;
        return data;
      });
      const status = linkStatus(data);
      if (status !== "ok") return { status };
      const sequence = (data as { sequence?: number }).sequence;
      return { status, sequence, endsAt: await endsAtOf(rescheduleHash) };
    },
    async cancel(hash) {
      const { data, error } = await supabase
        .rpc("cancel_appointment", { p_token_hash: hash })
        .abortSignal(timeout());
      if (error) throw error;
      return linkStatus(data);
    },
  };
}

/** Um tipo de atendimento como o passo 1 o mostra. */
export type OnlineType = {
  slug: string;
  name: string;
  description: string | null;
  durationMinutes: number;
  allowsPresential: boolean;
  allowsTeleconsult: boolean;
};

/** Os tipos ativos e online, em `sort_order` e depois pelo nome (BK-03, AC 1). */
export async function listOnlineTypes(): Promise<OnlineType[]> {
  const { data, error } = await createServiceClient()
    .from("appointment_types")
    .select("slug, name, description, duration_minutes, allows_presential, allows_teleconsult")
    .eq("is_active", true)
    .eq("bookable_online", true)
    .order("sort_order")
    .order("name")
    .abortSignal(timeout());
  if (error) throw error;
  return data.map((t) => ({
    slug: t.slug,
    name: t.name,
    description: t.description,
    durationMinutes: t.duration_minutes,
    allowsPresential: t.allows_presential,
    allowsTeleconsult: t.allows_teleconsult,
  }));
}
