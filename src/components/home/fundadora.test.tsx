import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { HomeFundadora } from "./fundadora";

describe("home fundadora", () => {
  it("founder on the home shows no photo", () => {
    const { container } = render(<HomeFundadora />);
    // Nenhuma imagem, nem decorativa, e nenhuma foto de fundo.
    expect(container.querySelector("img, picture, svg image")).toBeNull();
    for (const el of container.querySelectorAll<HTMLElement>("*"))
      expect(el.style.backgroundImage).toBe("");
    expect(container.innerHTML).not.toMatch(/bg-\[url|luciana-aparelho/);
  });

  it("founder keeps the 24 the quote the signature the bio and the button", () => {
    const { container } = render(<HomeFundadora />);
    expect(screen.getByText("24")).toBeInTheDocument();
    expect(screen.getByText("Anos de experiência da fundadora")).toBeInTheDocument();
    expect(container.querySelector("blockquote")).toHaveTextContent(
      "“Ouvir é muito mais do que perceber sons. Ouvir é participar, é aprender, é criar vínculos e continuar conectado com o mundo.”",
    );
    expect(screen.getByText("Luciana")).toBeInTheDocument();
    expect(container.querySelector("[data-founder-bio]")).toHaveTextContent(
      "Fonoaudióloga formada pela UCDB em 2001, docente no SENAC em Segurança no Trabalho.",
    );
    expect(screen.getByRole("link", { name: "Conheça a clínica" })).toHaveAttribute(
      "href",
      "/a-clinica",
    );
  });
});
