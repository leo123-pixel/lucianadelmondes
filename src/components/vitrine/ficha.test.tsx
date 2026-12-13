import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Ficha } from "./ficha";

function linhas() {
  const terms = screen.getAllByRole("term").map((t) => t.textContent);
  const defs = screen.getAllByRole("definition").map((d) => d.textContent);
  return terms.map((t, i) => [t, defs[i]]);
}

describe("ficha", () => {
  it("shows each field or a bracket marker", () => {
    const { rerender } = render(
      <Ficha
        modelo={{
          styles: ["receptor_no_canal", "intra_auricular", "retroauricular"],
          rechargeable: true,
          connectivity: ["bluetooth", "streaming", "app"],
          hearingLossDegrees: ["moderada", "severa", "profunda"],
        }}
        apps={["Beltone HearMax", "Beltone HearPlus"]}
      />,
    );
    expect(linhas()).toEqual([
      ["Estilos", "Receptor no canal, Intra-auricular, Retroauricular"],
      ["Bateria", "Recarregável"],
      ["Conexão", "Bluetooth, Streaming"],
      ["Apps", "Beltone HearMax, Beltone HearPlus"],
      ["Grau de perda", "Moderada, severa, profunda"],
    ]);

    // Modelo sem dado: cada campo vazio vira o marcador entre colchetes.
    rerender(
      <Ficha
        modelo={{ styles: [], rechargeable: false, connectivity: ["app"], hearingLossDegrees: [] }}
        apps={[]}
      />,
    );
    expect(linhas()).toEqual([
      ["Estilos", "[conforme ficha Beltone]"],
      ["Bateria", "Pilha"],
      ["Conexão", "[conforme ficha Beltone]"],
      ["Apps", "[conforme ficha Beltone]"],
      ["Grau de perda", "[conforme ficha Beltone]"],
    ]);
  });
});
