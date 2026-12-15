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
    // A checagem acima é o caminho rápido; a função do banco repete a checagem e grava sob
    // uma trava por WhatsApp e modelo, para envios simultâneos não gravarem duas linhas.
    async insert(row) {
      const { data, error } = await supabase
        .rpc("insert_lead_unless_recent", {
          p_name: row.name,
          p_whatsapp: row.whatsapp,
          // O tipo gerado não marca o parâmetro como anulável; a função aceita null.
          p_model_id: row.model_id as string,
          p_source: row.source,
          p_page_path: row.page_path as string,
          p_utm: row.utm,
          p_consent_at: row.consent_at,
          p_consent_version: row.consent_version,
        })
        .abortSignal(AbortSignal.timeout(3000));
      if (error) throw error;
      return data === true;
    },
    async modelName(id) {
      const { data, error } = await supabase
        .from("hearing_aid_models")
        .select("name")
        .eq("id", id)
        .abortSignal(AbortSignal.timeout(3000))
        .maybeSingle();
      if (error) throw error;
      return data?.name ?? null;
    },
  };
}
