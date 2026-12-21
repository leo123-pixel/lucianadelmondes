import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { HomeFundadora } from "./fundadora";

const ALT = "Luciana Delmondes, fonoaudióloga, segurando um aparelho auditivo receptor no canal";

describe("home fundadora", () => {
  it("founder shows the photo of Luciana with its alt text", () => {
    render(<HomeFundadora />);
    const foto = screen.getByRole("img", { name: ALT });
    expect(foto).toHaveAttribute("src", "/img/fundadora/luciana-aparelho.webp");
  });

  it("founder photo declares its size and loads lazily", () => {
    render(<HomeFundadora />);
    const foto = screen.getByRole("img", { name: ALT });
    expect(foto).toHaveAttribute("width", "800");
    expect(foto).toHaveAttribute("height", "1199");
    expect(foto).toHaveAttribute("loading", "lazy");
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
