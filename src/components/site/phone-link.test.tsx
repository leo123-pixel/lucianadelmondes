import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { PhoneLink } from "./phone-link";

vi.mock("next/navigation", () => ({ usePathname: () => "/contato" }));

afterEach(() => {
  delete window.dataLayer;
});

describe("phone link", () => {
  it("tracks phone_click with path and line", () => {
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

    // Sem clique, nenhum evento; cada clique registra caminho e linha.
    expect(window.dataLayer ?? []).toEqual([]);
    fireEvent.click(mobile);
    fireEvent.click(landline);
    expect(window.dataLayer).toEqual([
      { event: "phone_click", path: "/contato", line: "mobile" },
      { event: "phone_click", path: "/contato", line: "landline" },
    ]);
  });
});
