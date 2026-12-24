import { expect, test } from "@playwright/test";
import {
  agendar,
  ativosEntre,
  diaDoTeste,
  limpar,
  type Resultado,
  tipoAvaliacao,
  whatsappsDoTeste,
} from "./agenda";
import { serviceClient, testWhatsapp } from "./db";

/**
 * A corrida entre envios só se prova com várias conexões ao mesmo tempo: o pgTAP roda numa
 * transação só. Aqui as chamadas a book_appointment e reschedule_appointment pedem horários
 * que se sobrepõem, juntas. Rodam também com `--repeat-each=50 --workers=4` (E5b, AD-046):
 * antes da trava da agenda, uma delas às vezes terminava em 40P01 (deadlock detected). A
 * prova que não depende da sorte está em `agenda-trava.spec.ts`.
 */
test.describe("agenda db", () => {
  test("two simultaneous bookings save exactly one", async ({}, testInfo) => {
    const db = serviceClient();
    const tipoId = await tipoAvaliacao();
    const inicio = `${diaDoTeste(2031, testInfo)}T13:00:00Z`;
    const whatsapps = [testWhatsapp(), testWhatsapp()];
    const sufixo = `${Date.now()}-${Math.random()}`;

    try {
      const resultados = await Promise.all(
        whatsapps.map((w, i) => agendar(tipoId, inicio, w, `${i}-${sufixo}`)),
      );
      for (const r of resultados) expect(r.error).toBeNull();
      const status = resultados.map((r) => (r.data as Resultado).status).sort();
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
      await limpar(whatsapps);
    }
  });

  // C1 (RC-01, AC 1): oito inícios de 5 em 5 minutos; com 40 minutos de avaliação, todos se
  // sobrepõem dois a dois, então só um pode ficar.
  test("eight overlapping bookings at once save exactly one without deadlock", async ({}, testInfo) => {
    const tipoId = await tipoAvaliacao();
    const dia = diaDoTeste(2032, testInfo);
    const inicios = Array.from(
      { length: 8 },
      (_, i) => `${dia}T13:${String(i * 5).padStart(2, "0")}:00.000Z`,
    );
    const whatsapps = whatsappsDoTeste(1, testInfo, 8);
    const sufixo = `${Date.now()}-${Math.random()}`;

    try {
      const resultados = await Promise.all(
        inicios.map((inicio, i) => agendar(tipoId, inicio, whatsapps[i]!, `8-${i}-${sufixo}`)),
      );
      for (const r of resultados) expect(r.error).toBeNull();
      const status = resultados.map((r) => (r.data as Resultado).status);
      expect(status.filter((s) => s === "ok")).toHaveLength(1);
      expect(status.filter((s) => s === "taken")).toHaveLength(7);

      const ativos = await ativosEntre(`${dia}T12:00:00Z`, `${dia}T15:00:00Z`);
      expect(ativos).toHaveLength(1);
      const vencedor = inicios[status.indexOf("ok")]!;
      expect(new Date(ativos[0]!.starts_at).toISOString()).toBe(vencedor);
    } finally {
      await limpar(whatsapps);
    }
  });

  // C3 (RC-02, AC 3): um agendamento já gravado às 09:00 é movido para 13:10 enquanto três
  // pessoas pedem 13:00, 13:15 e 13:30; tudo se sobrepõe, então só uma gravação fica.
  test("a reschedule racing three bookings saves exactly one without deadlock", async ({}, testInfo) => {
    const tipoId = await tipoAvaliacao();
    const dia = diaDoTeste(2033, testInfo);
    const whatsapps = whatsappsDoTeste(2, testInfo, 4);
    const sufixo = `${Date.now()}-${Math.random()}`;
    const original = `${dia}T09:00:00.000Z`;

    try {
      const gravado = await agendar(tipoId, original, whatsapps[0]!, `orig-${sufixo}`);
      expect(gravado.error).toBeNull();
      expect((gravado.data as Resultado).status).toBe("ok");

      const pedidos = [`${dia}T13:00:00.000Z`, `${dia}T13:15:00.000Z`, `${dia}T13:30:00.000Z`];
      const [reagendado, ...agendados] = await Promise.all([
        serviceClient().rpc("reschedule_appointment", {
          p_token_hash: `corrida-r-orig-${sufixo}`,
          p_starts_at: `${dia}T13:10:00.000Z`,
          p_reschedule_hash: `corrida-r-novo-${sufixo}`,
          p_cancel_hash: `corrida-c-novo-${sufixo}`,
        }),
        ...pedidos.map((inicio, i) =>
          agendar(tipoId, inicio, whatsapps[i + 1]!, `r3-${i}-${sufixo}`),
        ),
      ]);
      for (const r of [reagendado!, ...agendados]) expect(r.error).toBeNull();
      const status = [reagendado!, ...agendados].map((r) => (r.data as Resultado).status);
      expect(status.filter((s) => s === "ok")).toHaveLength(1);
      expect(status.filter((s) => s === "taken")).toHaveLength(3);

      const ativos = await ativosEntre(`${dia}T12:00:00Z`, `${dia}T15:00:00Z`);
      expect(ativos).toHaveLength(1);
      // Se o reagendamento perdeu, o horário original continua dele; se ganhou, 09:00 ficou livre.
      const manha = await ativosEntre(`${dia}T08:00:00Z`, `${dia}T10:00:00Z`);
      expect(manha).toHaveLength(status[0] === "ok" ? 0 : 1);
    } finally {
      await limpar(whatsapps);
    }
  });
});
