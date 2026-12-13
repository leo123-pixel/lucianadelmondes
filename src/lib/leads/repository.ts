import "server-only";
import { createServiceClient } from "@/lib/supabase/service";
import type { LeadRepository } from "./create-lead";

/** `leads` não tem política para o `anon` (AP-01, AC 4): só o servidor lê e grava. */
export function serviceLeadRepository(): LeadRepository {
  const supabase = createServiceClient();
  return {
    async existsSince(whatsapp, modelId, since) {
      let query = supabase
        .from("leads")
        .select("id")
        .eq("whatsapp", whatsapp)
        .gte("created_at", since.toISOString())
        .limit(1);
      query = modelId ? query.eq("model_id", modelId) : query.is("model_id", null);
      const { data, error } = await query.abortSignal(AbortSignal.timeout(3000));
      if (error) throw error;
      return (data ?? []).length > 0;
    },
    async insert(row) {
      const { error } = await supabase
        .from("leads")
        .insert(row)
        .abortSignal(AbortSignal.timeout(3000));
      if (error) throw error;
    },
  };
}
