import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Logo } from "./logo";

describe("logo", () => {
  it("shows the official logo image with its alt text and no text logotype", () => {
    const { container } = render(<Logo />);
    const img = screen.getByRole("img", { name: "Plenitude Centro Auditivo" });
    expect(img).toHaveAttribute("src", "/brand/logo-plenitude.png");
    expect(img).toHaveAttribute("width", "946");
    expect(img).toHaveAttribute("height", "345");
    // Nada do logotipo textual provisório (AD-019) fica visível.
    const logo = container.querySelector("[data-logo]")!;
    const visivel = [...logo.querySelectorAll("span:not(.sr-only)")].map((s) => s.textContent);
    expect(visivel).toEqual([]);
    expect(logo).not.toHaveTextContent(/^Plenitude/);
  });

  it("links home with the name Plenitude Centro Auditivo, início", () => {
    render(<Logo />);
    const link = screen.getByRole("link", { name: "Plenitude Centro Auditivo, início" });
    expect(link).toHaveAttribute("href", "/");
    expect(link).not.toHaveAttribute("aria-label");
    expect(link).toHaveClass("min-h-11", "min-w-11");
  });

  it("shows no link on landings", () => {
    render(<Logo link={false} />);
    expect(screen.queryByRole("link")).toBeNull();
    expect(screen.getByRole("img", { name: "Plenitude Centro Auditivo" })).toBeInTheDocument();
  });

  it("uses 44 px below 1024 px and 56 px from it, or 72 px in the footer variant", () => {
    const { unmount } = render(<Logo />);
    expect(screen.getByRole("img")).toHaveClass("h-11", "lg:h-14", "w-auto");
    unmount();
    render(<Logo variant="rodape" />);
    expect(screen.getByRole("img")).toHaveClass("h-[72px]", "w-auto");
  });
});
