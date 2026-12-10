import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { ModelosLista } from "./modelos";

describe("home models", () => {
  it("shows up to three featured models linking to their pages", async () => {
    const rows = ["um", "dois", "tres", "quatro"].map((s) => ({
      slug: `beltone-${s}`,
      name: `Beltone ${s}`,
      label: null,
      summary: `Resumo ${s}`,
    }));
    render(await ModelosLista({ fetcher: async () => rows }));
    const links = screen.getAllByRole("link");
    expect(links.map((a) => a.getAttribute("href"))).toEqual([
      "/aparelhos-auditivos/beltone-um",
      "/aparelhos-auditivos/beltone-dois",
      "/aparelhos-auditivos/beltone-tres",
    ]);
    expect(screen.getByRole("heading", { name: "Beltone um" })).toBeInTheDocument();
    expect(screen.queryByText("Beltone quatro")).toBeNull();
  });

  it("shows the placeholders when the catalogue fails", async () => {
    vi.spyOn(console, "warn").mockImplementation(() => {});
    render(
      await ModelosLista({
        fetcher: async () => {
          throw new Error("offline");
        },
      }),
    );
    expect(screen.getAllByRole("heading", { level: 3 }).map((h) => h.textContent)).toEqual([
      "Beltone Envision",
      "Beltone Serene",
      "Beltone Rely",
    ]);
  });
});
