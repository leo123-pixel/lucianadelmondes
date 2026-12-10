import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { HomeDepoimentos } from "./depoimentos";

const row = (first_name: string, authorization_on_file = true) => ({
  first_name,
  city: "Campo Grande",
  text: `Voltei a conversar sem pedir para repetirem (${first_name.length}).`,
  authorization_on_file,
  is_visible: true,
});

describe("home testimonials", () => {
  it("renders nothing without testimonials", async () => {
    vi.spyOn(console, "warn").mockImplementation(() => {});
    // Nenhum autorizado.
    expect(await HomeDepoimentos({ fetcher: async () => [row("João", false)] })).toBeNull();
    // Tabela vazia.
    expect(await HomeDepoimentos({ fetcher: async () => [] })).toBeNull();
    // Banco fora do ar.
    expect(
      await HomeDepoimentos({
        fetcher: async () => {
          throw new Error("offline");
        },
      }),
    ).toBeNull();
  });

  it("shows up to three with first name and city under quem já passou por aqui", async () => {
    const rows = ["Maria Souza", "Carlos", "Ana", "Pedro"].map((n) => row(n));
    render((await HomeDepoimentos({ fetcher: async () => rows }))!);
    expect(screen.getByRole("heading", { level: 2 })).toHaveTextContent("Quem já passou por aqui");
    expect(screen.getAllByRole("figure")).toHaveLength(3);
    expect(screen.getByText("Maria · Campo Grande")).toBeInTheDocument();
    expect(screen.queryByText(/Souza/)).toBeNull();
    expect(screen.queryByText(/Pedro/)).toBeNull();
  });
});
