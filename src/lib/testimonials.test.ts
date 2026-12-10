import { afterEach, describe, expect, it, vi } from "vitest";
import { getAuthorizedTestimonials } from "./testimonials";

afterEach(() => {
  vi.restoreAllMocks();
});

const row = (over: Record<string, unknown>) => ({
  first_name: "Maria",
  city: "Campo Grande",
  text: "Voltei a conversar no almoço de domingo.",
  authorization_on_file: true,
  is_visible: true,
  ...over,
});

describe("testimonials", () => {
  it("returns only authorized ones with first name and city", async () => {
    const list = await getAuthorizedTestimonials(3, async () => [
      row({ first_name: "Maria Aparecida Souza", city: "Campo Grande" }),
      row({ first_name: "João", authorization_on_file: false }),
      row({ first_name: "Ana", is_visible: false }),
      row({ first_name: "Carlos", city: "Dourados", text: "Ouço a TV no volume normal." }),
    ]);
    // Só os autorizados e visíveis; do nome, só o primeiro; sobrenome nunca aparece.
    expect(list).toEqual([
      { nome: "Maria", cidade: "Campo Grande", texto: "Voltei a conversar no almoço de domingo." },
      { nome: "Carlos", cidade: "Dourados", texto: "Ouço a TV no volume normal." },
    ]);
    expect(JSON.stringify(list)).not.toMatch(/Souza|Aparecida|João|Ana/);
  });

  it("respects the limit", async () => {
    const rows = ["A", "B", "C", "D"].map((n) => row({ first_name: n }));
    const list = await getAuthorizedTestimonials(1, async () => rows);
    expect(list.map((t) => t.nome)).toEqual(["A"]);
  });

  it("returns an empty list when the database fails", async () => {
    vi.spyOn(console, "warn").mockImplementation(() => {});
    await expect(
      getAuthorizedTestimonials(3, async () => {
        throw new Error("relation testimonials does not exist");
      }),
    ).resolves.toEqual([]);
  });
});
