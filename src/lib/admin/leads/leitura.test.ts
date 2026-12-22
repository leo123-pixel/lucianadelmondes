import { describe, expect, it, vi } from "vitest";
import { bancoDeTeste } from "../banco-de-teste";
import { contarNovosDaSemana, listarLeads } from "./leitura";

vi.mock("server-only", () => ({}));
vi.mock("@/lib/supabase/server", () => ({ createClient: vi.fn() }));

const LINHA = {
  id: "l1",
  name: "Maria Alves",
  whatsapp: "67991271234",
  source: "vitrine_modelo",
  utm: { utm_source: "instagram" },
  status: "novo",
  created_at: "2026-12-22T13:41:00+00:00",
  hearing_aid_models: { name: "Beltone Serene" },
};
const inicioDe = (url: URL) => Number(url.searchParams.get("offset") ?? 0);
const FORA = {
  corpo: { code: "PGRST103", message: "Requested range not satisfiable" },
  status: 416,
};

describe("listarLeads", () => {
  it("orders from the newest", async () => {
    const { cliente, pedidos } = bancoDeTeste(() => ({ corpo: [LINHA], total: 1 }));
    expect(await listarLeads(1, cliente)).toEqual({
      linhas: [
        {
          id: "l1",
          nome: "Maria Alves",
          whatsapp: "67991271234",
          modelo: "Beltone Serene",
          origem: "Instagram",
          quando: "2026-12-22T13:41:00+00:00",
          status: "novo",
        },
      ],
      total: 1,
      pagina: 1,
    });
    expect(pedidos[0].searchParams.get("order")).toBe("created_at.desc,id.asc");
    expect(pedidos[0].searchParams.get("limit")).toBe("50");
  });

  it("opens the last page there is", async () => {
    const { cliente } = bancoDeTeste((url) =>
      inicioDe(url) > 120 ? FORA : { corpo: [LINHA], total: 120 },
    );
    expect(await listarLeads(9, cliente)).toMatchObject({ pagina: 3, total: 120 });
  });

  it("opens the last page when the total is exactly 50", async () => {
    const { cliente } = bancoDeTeste((url) =>
      inicioDe(url) === 0 ? { corpo: [LINHA], total: 50 } : { corpo: [], total: 50 },
    );
    expect(await listarLeads(2, cliente)).toMatchObject({ pagina: 1, linhas: [{ id: "l1" }] });
  });

  it("throws when the database fails", async () => {
    const { cliente } = bancoDeTeste(() => ({ corpo: { code: "X", message: "x" }, status: 500 }));
    await expect(listarLeads(1, cliente)).rejects.toMatchObject({ code: "X" });
  });
});

describe("contarNovosDaSemana", () => {
  it("counts every status since monday", async () => {
    const { cliente, pedidos } = bancoDeTeste(() => ({ corpo: null, total: 3 }));
    expect(await contarNovosDaSemana(new Date("2026-12-22T16:00:00Z"), cliente)).toBe(3);
    expect(pedidos[0].searchParams.get("created_at")).toBe("gte.2026-12-21T04:00:00.000Z");
    expect(pedidos[0].searchParams.has("status")).toBe(false);
  });
});
