import { expect, test } from "@playwright/test";
import { serviceClient, testWhatsapp } from "./db";

type Dias = { days: { date: string; times: string[] }[] };

/**
 * A API pública de horários (BK-02): por dia, só a data e os instantes de início. Um
 * agendamento gravado no banco tira o horário da lista sem deixar nada dele na resposta.
 */
test.describe("horarios", () => {
  test("api answers dates and times without anyone's data", async ({ request }) => {
    const antes = await request.get("/api/horarios?tipo=avaliacao-auditiva");
    expect(antes.status()).toBe(200);
    expect(antes.headers()["cache-control"]).toBe("no-store");
    const livres = (await antes.json()) as Dias;
    const alvo = livres.days.at(-1)?.times.at(-1);
    if (!alvo) throw new Error("a agenda local não tem horário livre");

    const db = serviceClient();
    const { data: tipo, error: tipoError } = await db
      .from("appointment_types")
      .select("id")
      .eq("slug", "avaliacao-auditiva")
      .single();
    if (tipoError) throw tipoError;

    const marca = `${Date.now()}${Math.floor(Math.random() * 1e6)}`;
    const nome = `Paciente Sigilo ${marca}`;
    const whatsapp = testWhatsapp();
    const email = `sigilo${marca}@teste.local`;
    const { data: gravado, error } = await db.rpc("book_appointment", {
      p_type_id: tipo.id,
      p_modality: "presencial",
      p_starts_at: alvo,
      p_name: nome,
      p_whatsapp: whatsapp,
      p_email: email,
      p_consent_at: new Date().toISOString(),
      p_consent_version: "e2e",
      p_interest_model_id: null as unknown as string,
      p_source: "agendar",
      p_utm: {},
      p_reschedule_hash: `sigilo-r-${marca}`,
      p_cancel_hash: `sigilo-c-${marca}`,
    });
    if (error) throw error;
    const { status, appointment_id: id } = gravado as { status: string; appointment_id: string };
    expect(status).toBe("ok");

    try {
      const depois = await request.get("/api/horarios?tipo=avaliacao-auditiva");
      expect(depois.status()).toBe(200);
      const texto = await depois.text();
      for (const dado of [
        nome,
        "Sigilo",
        whatsapp,
        email,
        id,
        "confirmado",
        "status",
        "patient",
        "name",
      ]) {
        expect(texto).not.toContain(dado);
      }

      const corpo = JSON.parse(texto) as Dias;
      expect(Object.keys(corpo)).toEqual(["days"]);
      for (const dia of corpo.days) {
        expect(Object.keys(dia)).toEqual(["date", "times"]);
        expect(dia.date).toMatch(/^\d{4}-\d{2}-\d{2}$/);
        for (const t of dia.times) expect(t).toMatch(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:00\.000Z$/);
      }
      expect(corpo.days.flatMap((d) => d.times)).not.toContain(alvo);
    } finally {
      await db.from("booking_tokens").delete().eq("appointment_id", id);
      await db.from("appointments").delete().eq("id", id);
      await db.from("patients").delete().eq("whatsapp", whatsapp);
    }
  });
});
