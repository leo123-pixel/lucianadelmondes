import { readFileSync } from "node:fs";
import path from "node:path";
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Assinatura } from "./assinatura";

describe("assinatura", () => {
  it("renders Italianno with data-assinatura", () => {
    render(<Assinatura>Luciana</Assinatura>);
    const assinatura = screen.getByText("Luciana");
    expect(assinatura).toHaveAttribute("data-assinatura");
    expect(assinatura).toHaveClass("font-script");

    // font-script aponta para a Italianno carregada por next/font.
    const root = path.resolve(__dirname, "../../..");
    const css = readFileSync(path.join(root, "src/app/globals.css"), "utf8");
    expect(css).toMatch(/--font-script:\s*var\(--font-italianno\),\s*"Italianno"/);
    const fonts = readFileSync(path.join(root, "src/app/fonts.ts"), "utf8");
    expect(fonts).toMatch(/Italianno\(\{[^}]*variable:\s*"--font-italianno"/);
  });
});
