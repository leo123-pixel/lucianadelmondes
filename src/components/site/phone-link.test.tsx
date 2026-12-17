import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { PhoneLink } from "./phone-link";

describe("phone link", () => {
  // O registro do clique (phone_click com caminho e linha) passou para o ouvinte único de
  // Medicao (E13): o caso está em medicao.test.tsx.
  it("links the international tel format as a text link or a button", () => {
    render(
      <>
        <PhoneLink phone="(67) 99127-2015" line="mobile" />
        <PhoneLink phone="(67) 3301-9858" line="landline" variant="outline">
          Ligar para o fixo
        </PhoneLink>
      </>,
    );
    const mobile = screen.getByRole("link", { name: "(67) 99127-2015" });
    const landline = screen.getByRole("link", { name: "Ligar para o fixo" });

    // Formato internacional, só dígitos depois do +55.
    expect(mobile).toHaveAttribute("href", "tel:+5567991272015");
    expect(landline).toHaveAttribute("href", "tel:+556733019858");
  });
});
