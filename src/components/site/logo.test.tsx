import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Logo } from "./logo";

describe("logo", () => {
  it("shows the text logotype linking home", () => {
    render(<Logo />);
    const link = screen.getByRole("link", { name: "Plenitude Centro Auditivo, início" });
    expect(link).toHaveAttribute("href", "/");
    expect(link.textContent?.toUpperCase()).toBe("PLENITUDE · CENTRO AUDITIVO");
    expect(link.querySelector("img")).toBeNull();
  });
});
