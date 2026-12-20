import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Logo } from "./logo";

describe("logo", () => {
  it("shows the official logo image with its alt text and no text logotype", () => {
    const { container } = render(<Logo />);
    const img = screen.getByRole("img", { name: "Plenitude Centro Auditivo" });
    // Entregue pelo next/image a partir do arquivo oficial, no tamanho em que aparece (AD-049).
    const src = new URL(img.getAttribute("src")!, "http://localhost");
    expect(src.pathname).toBe("/_next/image");
    expect(src.searchParams.get("url")).toBe("/brand/logo-plenitude.png");
    expect(img.getAttribute("srcset")).toMatch(/url=%2Fbrand%2Flogo-plenitude\.png/);
    expect(img).toHaveAttribute("sizes", "(min-width: 1024px) 154px, 121px");
    expect(img).toHaveAttribute("width", "946");
    expect(img).toHaveAttribute("height", "345");
    // Nada do logotipo textual provisório (AD-019) fica visível.
    const logo = container.querySelector("[data-logo]")!;
    expect(logo.textContent).toBe("");
  });

  it("links home with the name Plenitude Centro Auditivo, início", () => {
    render(<Logo />);
    const link = screen.getByRole("link", { name: "Plenitude Centro Auditivo, início" });
    expect(link).toHaveAttribute("href", "/");
    expect(link).toHaveClass("min-h-11", "min-w-11");
  });

  it("shows no link on landings", () => {
    render(<Logo link={false} />);
    expect(screen.queryByRole("link")).toBeNull();
    expect(screen.getByRole("img", { name: "Plenitude Centro Auditivo" })).toBeInTheDocument();
  });

  it("uses 44 px below 1024 px and 56 px from it, or 72 px in the footer variant", () => {
    const { unmount } = render(<Logo />);
    expect(screen.getByRole("img")).toHaveClass("h-[44px]", "lg:h-[56px]", "w-auto");
    unmount();
    render(<Logo variant="rodape" />);
    expect(screen.getByRole("img")).toHaveClass("h-[72px]", "w-auto");
    expect(screen.getByRole("img")).toHaveAttribute("sizes", "198px");
  });
});
