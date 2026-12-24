import { describe, expect, it, vi } from "vitest";
import { bancoDeTeste } from "../banco-de-teste";
import { listarModelos } from "./leitura";

vi.mock("server-only", () => ({}));
vi.mock("@/lib/supabase/server", () => ({ createClient: vi.fn() }));

const linha = (name: string, sort_order: number, extra: Record<string, unknown> = {}) => ({
  id: name,
  name,
  label: null,
  is_active: true,
  is_featured: false,
  sort_order,
  hearing_aid_media: [],
  ...extra,
});

describe("listarModelos", () => {
  it("keeps hidden models in catalogue order", async () => {
    const { cliente, pedidos } = bancoDeTeste(() => ({
      corpo: [
        linha("Último", 9, { is_active: false }),
        linha("Beta", 2),
        linha("Alfa", 2, {
          label: "Discreto",
          is_featured: true,
          hearing_aid_media: [
            { storage_path: "beltone/2.webp", sort_order: 2 },
            { storage_path: "beltone/1.webp", sort_order: 1 },
          ],
        }),
        linha("Primeiro", 1),
      ],
    }));
    const modelos = await listarModelos(cliente);
    expect(modelos.map((m) => [m.nome, m.ativo])).toEqual([
      ["Primeiro", true],
      ["Alfa", true],
      ["Beta", true],
      ["Último", false],
    ]);
    expect(modelos[1]).toEqual({
      id: "Alfa",
      nome: "Alfa",
      rotulo: "Discreto",
      ativo: true,
      destaque: true,
      foto: "/beltone/1.webp",
    });
    // Nenhum filtro na consulta: os ocultos também vêm.
    expect(pedidos[0].searchParams.has("is_active")).toBe(false);
  });
});
