import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { LandingDepoimento } from "./depoimento";

const row = (first_name: string, text: string, authorization_on_file = true) => ({
  first_name,
  city: "Campo Grande",
  text,
  authorization_on_file,
  is_visible: true,
});

describe("landing testimonial", () => {
  it("renders one or nothing", async () => {
    vi.spyOn(console, "warn").mockImplementation(() => {});
    // Nenhum autorizado, tabela vazia ou banco fora do ar: nenhum bloco.
    expect(
      await LandingDepoimento({ fetcher: async () => [row("João", "Sem autorização.", false)] }),
    ).toBeNull();
    expect(await LandingDepoimento({ fetcher: async () => [] })).toBeNull();
    expect(
      await LandingDepoimento({
        fetcher: async () => {
          throw new Error("offline");
        },
      }),
    ).toBeNull();

    // Com vários autorizados, só um aparece, com primeiro nome e cidade.
    render(
      (await LandingDepoimento({
        fetcher: async () => [
          row("Maria Aparecida", "Voltei a conversar com os netos."),
          row("José", "Atendimento sem pressa."),
        ],
      }))!,
    );
    expect(screen.getAllByRole("figure")).toHaveLength(1);
    expect(screen.getByText("Voltei a conversar com os netos.")).toBeInTheDocument();
    expect(screen.getByText("Maria · Campo Grande")).toBeInTheDocument();
    expect(screen.queryByText("Atendimento sem pressa.")).toBeNull();
  });
});
