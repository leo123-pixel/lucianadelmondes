import { createClient } from "@supabase/supabase-js";
import { describe, expect, it, vi } from "vitest";
import type { Database } from "@/lib/supabase/types";
import { type ClienteDoPainel, lerAgendamento, listarAgendamentos } from "./leitura";
import { lerFiltros } from "./periodo";

vi.mock("server-only", () => ({}));
vi.mock("@/lib/supabase/server", () => ({ createClient: vi.fn() }));

const AGORA = new Date("2026-12-22T15:00:00Z");

type Resposta = { corpo: unknown; status?: number; total?: number };

/** O cliente de verdade com a rede simulada: guarda cada endereço pedido ao PostgREST. */
function banco(responder: (url: URL) => Resposta) {
  const pedidos: URL[] = [];
  const cliente = createClient<Database>("http://banco.local", "chave", {
    auth: { persistSession: false },
    global: {
      fetch: async (entrada) => {
        const url = new URL(entrada instanceof Request ? entrada.url : String(entrada));
        pedidos.push(url);
        const { corpo, status = 200, total } = responder(url);
        return new Response(JSON.stringify(corpo), {
          status,
          headers: {
            "content-type": "application/json",
            ...(total === undefined ? {} : { "content-range": `0-0/${total}` }),
          },
        });
      },
    },
  });
  return { cliente: cliente as unknown as ClienteDoPainel, pedidos };
}

const linha = (id: string, extra: Record<string, unknown> = {}) => ({
  id,
  starts_at: "2026-12-23T14:00:00+00:00",
  ends_at: "2026-12-23T14:40:00+00:00",
  status: "confirmado",
  modality: "presencial",
  source: "agendar",
  appointment_types: { name: "Avaliação auditiva" },
  patients: { name: "Maria Alves", whatsapp: "67991272015", email: "m@teste.local" },
  hearing_aid_models: null,
  ...extra,
});

describe("listarAgendamentos", () => {
  it("filters by status inside the period", async () => {
    const { cliente, pedidos } = banco(() => ({ corpo: [linha("a")], total: 1 }));
    const lista = await listarAgendamentos(
      lerFiltros({ periodo: "7-dias", status: "confirmado" }),
      AGORA,
      cliente,
    );
    const busca = pedidos[0].searchParams;
    expect(busca.getAll("starts_at")).toEqual([
      "gte.2026-12-22T04:00:00.000Z",
      "lt.2026-12-29T04:00:00.000Z",
    ]);
    expect(busca.get("status")).toBe("eq.confirmado");
    expect(busca.get("order")).toBe("starts_at.asc,id.asc");
    expect(lista).toEqual({
      total: 1,
      pagina: 1,
      linhas: [
        {
          id: "a",
          inicio: "2026-12-23T14:00:00+00:00",
          fim: "2026-12-23T14:40:00+00:00",
          status: "confirmado",
          modalidade: "presencial",
          tipo: "Avaliação auditiva",
          nome: "Maria Alves",
          whatsapp: "67991272015",
          email: "m@teste.local",
          modelo: null,
          origem: "agendar",
        },
      ],
    });
  });

  it("asks for the second 50 and reverses the past", async () => {
    const { cliente, pedidos } = banco(() => ({ corpo: [], total: 51 }));
    const lista = await listarAgendamentos(
      lerFiltros({ periodo: "passados", pagina: "2" }),
      AGORA,
      cliente,
    );
    const busca = pedidos[0].searchParams;
    expect([busca.get("offset"), busca.get("limit")]).toEqual(["50", "50"]);
    expect(busca.get("order")).toBe("starts_at.desc,id.asc");
    expect(busca.has("status")).toBe(false);
    expect(lista).toMatchObject({ total: 51, pagina: 2 });
  });

  it("goes back to the first page when the page asked is past the end", async () => {
    const { cliente } = banco((url) =>
      url.searchParams.get("offset") === "0"
        ? { corpo: [linha("a")], total: 1 }
        : { corpo: { code: "PGRST103", message: "fora do alcance" }, status: 416 },
    );
    const lista = await listarAgendamentos(lerFiltros({ pagina: "9" }), AGORA, cliente);
    expect(lista).toMatchObject({ pagina: 1, total: 1 });
    expect(lista.linhas).toHaveLength(1);
  });

  it("opens the last page there is when the total drops to exactly 50", async () => {
    const { cliente } = banco((url) =>
      url.searchParams.get("offset") === "0"
        ? { corpo: Array.from({ length: 50 }, (_, i) => linha(`a${i}`)), total: 50 }
        : { corpo: [], total: 50 },
    );
    const lista = await listarAgendamentos(lerFiltros({ pagina: "2" }), AGORA, cliente);
    expect(lista).toMatchObject({ pagina: 1, total: 50 });
    expect(lista.linhas).toHaveLength(50);
  });

  it("opens the last page of the ones outside the hours too", async () => {
    // Sem faixa nenhuma, os 50 estão fora do horário.
    const { cliente } = banco((url) => {
      if (url.pathname.endsWith("/availability_rules")) return { corpo: [] };
      if (url.pathname.endsWith("/settings"))
        return {
          corpo: {
            booking_min_notice_hours: 12,
            reschedule_deadline_hours: 24,
            slot_step_minutes: 30,
          },
        };
      return { corpo: Array.from({ length: 50 }, (_, i) => linha(`a${i}`)) };
    });
    const lista = await listarAgendamentos(lerFiltros({ fora: "1", pagina: "2" }), AGORA, cliente);
    expect(lista).toMatchObject({ pagina: 1, total: 50 });
    expect(lista.linhas).toHaveLength(50);
  });

  it("lists only the future ones outside the hours", async () => {
    const { cliente } = banco((url) => {
      if (url.pathname.endsWith("/availability_rules"))
        return { corpo: [{ weekday: 3, start_time: "08:00:00", end_time: "10:30:00" }] };
      if (url.pathname.endsWith("/settings"))
        return {
          corpo: {
            booking_min_notice_hours: 12,
            reschedule_deadline_hours: 24,
            slot_step_minutes: 30,
          },
        };
      // Quarta, 23/12: 10:00 às 10:40 passa das 10:30; 08:00 às 08:40 cabe.
      return {
        corpo: [
          linha("cabe", {
            starts_at: "2026-12-23T12:00:00+00:00",
            ends_at: "2026-12-23T12:40:00+00:00",
          }),
          linha("fora"),
        ],
      };
    });
    const lista = await listarAgendamentos(lerFiltros({ fora: "1" }), AGORA, cliente);
    expect(lista.linhas.map((l) => l.id)).toEqual(["fora"]);
    expect(lista.total).toBe(1);
  });
});

describe("lerAgendamento", () => {
  it("answers null to an id that is not one without asking the database", async () => {
    const { cliente, pedidos } = banco(() => ({ corpo: null }));
    expect(await lerAgendamento("x' or 1=1", cliente)).toBeNull();
    expect(pedidos).toHaveLength(0);
  });
});
