import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/lib/supabase/types";
import type { FaixaSalva } from "./disponibilidade";

/** As regras gravadas: faixas de `availability_rules` e os três campos de `settings`. */
export type RegrasGravadas = {
  faixas: FaixaSalva[];
  antecedencia: number;
  reagendar: number;
  intervalo: number;
};

/** "08:00:00" do banco vira "08:00", como no formulário. */
const hhmm = (hora: string) => hora.slice(0, 5);

/** Lê as regras com a sessão da equipe (RLS); erro do banco lança. */
export async function lerRegras(supabase: SupabaseClient<Database>): Promise<RegrasGravadas> {
  const [regras, settings] = await Promise.all([
    supabase
      .from("availability_rules")
      .select("weekday, start_time, end_time")
      .order("weekday")
      .order("start_time"),
    supabase
      .from("settings")
      .select("booking_min_notice_hours, reschedule_deadline_hours, slot_step_minutes")
      .eq("id", 1)
      .single(),
  ]);
  if (regras.error) throw regras.error;
  if (settings.error) throw settings.error;
  return {
    faixas: regras.data.map((r) => ({
      weekday: r.weekday,
      start_time: hhmm(r.start_time),
      end_time: hhmm(r.end_time),
    })),
    antecedencia: settings.data.booking_min_notice_hours,
    reagendar: settings.data.reschedule_deadline_hours,
    intervalo: settings.data.slot_step_minutes,
  };
}
