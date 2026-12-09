import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Logo } from "./logo";

describe("logo", () => {
  it("shows the text logotype linking home", () => {
    render(<Logo />);
    const link = screen.getByRole("link", { name: "Plenitude Centro Auditivo, início" });
    expect(link).toHaveAttribute("href", "/");
    // O nome acessível começa pelo texto que se vê (controle por voz).
    const visivel = [...link.querySelectorAll("span:not(.sr-only)")].map((s) => s.textContent);
    expect(visivel).toEqual(["Plenitude", "Centro Auditivo"]);
    expect(link).not.toHaveAttribute("aria-label");
    expect(link.querySelector("img")).toBeNull();
  });
});
