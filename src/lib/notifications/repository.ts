import "server-only";
import { createServiceClient } from "@/lib/supabase/service";
import type { ClaimedReminder, ReminderRepository } from "./lembretes";

const TIMEOUT_MS = 5000;

/**
 * RPCs do lembrete pelo service role (só ele executa as duas funções). O `claimed_at` volta
 * como o banco o escreveu: `release_reminder` compara o carimbo exato, com microssegundos,
 * e um `Date` perderia a precisão.
 */
export function serviceReminderRepository(): ReminderRepository {
  const supabase = createServiceClient();
  return {
    async claim(from, to) {
      const { data, error } = await supabase
        .rpc("claim_reminders", { p_from: from.toISOString(), p_to: to.toISOString() })
        .abortSignal(AbortSignal.timeout(TIMEOUT_MS));
      if (error) throw error;
      return (data ?? []).map((row): ClaimedReminder => ({
        id: row.id,
        startsAt: row.starts_at,
        endsAt: row.ends_at,
        claimedAt: row.claimed_at,
        modality: row.modality,
        typeName: row.type_name,
        name: row.name,
        email: row.email,
      }));
    },
    async release(id, claimedAt) {
      const { data, error } = await supabase
        .rpc("release_reminder", { p_id: id, p_claimed_at: claimedAt })
        .abortSignal(AbortSignal.timeout(TIMEOUT_MS));
      if (error) throw error;
      return data === true;
    },
  };
}
