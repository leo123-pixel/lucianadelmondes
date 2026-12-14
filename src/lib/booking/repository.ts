import "server-only";
import { createServiceClient } from "@/lib/supabase/service";
import type { AgendaReader, BookableType } from "./free-times";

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
