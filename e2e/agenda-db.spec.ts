import { expect, test } from "@playwright/test";
import { serviceClient, testWhatsapp } from "./db";

/**
 * A corrida entre dois envios só se prova com duas conexões ao mesmo tempo: o pgTAP roda
 * numa transação só. Aqui duas chamadas a book_appointment pedem o mesmo horário juntas.
 */
test.describe("agenda db", () => {
  test("two simultaneous bookings save exactly one", async () => {
    const db = serviceClient();
    const { data: tipo, error: tipoError } = await db
      .from("appointment_types")
      .select("id")
      .eq("slug", "avaliacao-auditiva")
      .single();
    if (tipoError) throw tipoError;

    // Bem fora do horizonte da agenda, para não tirar horário dos outros testes. Uma hora
    // sorteada entre 100 mil (2031 a 2042): duas execuções em paralelo não disputam o mesmo
    // instante, e quem perde a corrida perde só para a outra chamada deste teste.
    const hora = Math.floor(Math.random() * 100_000);
    const inicio = new Date(Date.UTC(2031, 0, 1) + hora * 3_600_000).toISOString();
    const whatsapps = [testWhatsapp(), testWhatsapp()];
    const sufixo = `${Date.now()}-${Math.random()}`;

    const chamar = (whatsapp: string, i: number) =>
      db.rpc("book_appointment", {
        p_type_id: tipo.id,
        p_modality: "presencial",
        p_starts_at: inicio,
        p_name: `Corrida ${i}`,
        p_whatsapp: whatsapp,
        p_email: `corrida${i}@teste.local`,
        p_consent_at: new Date().toISOString(),
        p_consent_version: "e2e",
        p_interest_model_id: null as unknown as string,
        p_source: "agendar",
        p_utm: {},
        p_reschedule_hash: `corrida-r-${i}-${sufixo}`,
        p_cancel_hash: `corrida-c-${i}-${sufixo}`,
      });

    try {
      const resultados = await Promise.all(whatsapps.map(chamar));
      for (const r of resultados) expect(r.error).toBeNull();
      const status = resultados.map((r) => (r.data as { status: string }).status).sort();
      expect(status).toEqual(["ok", "taken"]);

      const { data: linhas, error } = await db
        .from("appointments")
        .select("id, patients!inner(whatsapp)")
        .eq("starts_at", inicio)
        .neq("status", "cancelado");
      if (error) throw error;
      expect(linhas).toHaveLength(1);

      const { count } = await db
        .from("patients")
        .select("id", { count: "exact", head: true })
        .in("whatsapp", whatsapps);
      expect(count).toBe(1);
    } finally {
      const { data: pacientes } = await db.from("patients").select("id").in("whatsapp", whatsapps);
      const ids = (pacientes ?? []).map((p) => p.id);
      if (ids.length) {
        await db.from("appointments").delete().in("patient_id", ids);
        await db.from("patients").delete().in("id", ids);
      }
    }
  });
});
