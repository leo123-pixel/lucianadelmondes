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
    // uma trava por WhatsApp e modelo, para envios simultâneos não gravarem duas linhas. Ela
    // devolve também o id do lead e o nome do modelo, para o aviso à clínica (E6).
    async insert(row) {
      const { data, error } = await supabase
        .rpc("insert_lead", {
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
      const result = data as { inserted?: boolean; lead_id?: string; model_name?: string | null };
      if (!result?.inserted || !result.lead_id) return null;
      return { leadId: result.lead_id, modelName: result.model_name ?? null };
    },
  };
}
