import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Button } from "./button";

describe("button", () => {
  it("renders primary outline and link variants", () => {
    render(
      <>
        <Button href="/agendar">Agendar avaliação</Button>
        <Button variant="outline" href="/servicos">
          Conhecer serviços
        </Button>
        <Button variant="link" href="/a-clinica">
          Vamos entender juntos
        </Button>
        <Button variant="outline">Enviar</Button>
      </>,
    );

    const primary = screen.getByRole("link", { name: "Agendar avaliação" });
    expect(primary).toHaveAttribute("href", "/agendar");
    expect(primary).toHaveAttribute("data-variant", "primary");

    const outline = screen.getByRole("link", { name: "Conhecer serviços" });
    expect(outline).toHaveAttribute("href", "/servicos");
    expect(outline).toHaveAttribute("data-variant", "outline");

    // A seta do link é decorativa: o nome acessível é só o texto.
    const link = screen.getByRole("link", { name: "Vamos entender juntos" });
    expect(link).toHaveAttribute("data-variant", "link");
    expect(link).toHaveTextContent("Vamos entender juntos→");
    expect(link.querySelector('[aria-hidden="true"]')).toHaveTextContent("→");
    expect(primary.querySelector('[aria-hidden="true"]')).toBeNull();

    // Aparência de cada variante, pelos tokens da marca.
    expect(primary).toHaveClass("bg-ouro", "text-grafite", "rounded-pill");
    expect(outline).toHaveClass("border", "rounded-pill");
    expect(outline).not.toHaveClass("bg-ouro");
    expect(link).not.toHaveClass("bg-ouro", "border", "rounded-pill");
    expect(link).toHaveClass("text-accent");

    // Sem href, um botão de verdade que não envia formulário por engano.
    const button = screen.getByRole("button", { name: "Enviar" });
    expect(button).toHaveAttribute("type", "button");
    expect(button).toHaveAttribute("data-variant", "outline");
  });

  it("shows the arrow on primary and outline when asked", () => {
    render(
      <>
        <Button href="/agendar" arrow>
          Agende sua avaliação auditiva
        </Button>
        <Button href="/servicos" variant="outline" arrow>
          Conhecer serviços
        </Button>
        <Button href="/contato">Sem seta</Button>
        <Button href="/blog" variant="link">
          Ver todos os artigos
        </Button>
      </>,
    );
    const withArrow = (name: string) =>
      screen.getByRole("link", { name }).querySelector('[data-arrow][aria-hidden="true"]');
    // O nome acessível continua sendo só o rótulo.
    expect(withArrow("Agende sua avaliação auditiva")).not.toBeNull();
    expect(withArrow("Conhecer serviços")).not.toBeNull();
    expect(withArrow("Sem seta")).toBeNull();
    expect(withArrow("Ver todos os artigos")).not.toBeNull();
    // A seta vem depois do rótulo.
    const primary = screen.getByRole("link", { name: "Agende sua avaliação auditiva" });
    expect(primary.lastElementChild).toHaveAttribute("data-arrow");
  });

  it("opens the whatsapp booking shortcut and outside links in a new tab", () => {
    render(
      <>
        <Button href="/whatsapp">Agendar avaliação</Button>
        <Button href="https://wa.me/5567991272015">WhatsApp</Button>
        <Button href="/contato">Contato</Button>
      </>,
    );
    for (const name of ["Agendar avaliação", "WhatsApp"]) {
      const link = screen.getByRole("link", { name });
      expect(link).toHaveAttribute("target", "_blank");
      expect(link).toHaveAttribute("rel", "noopener noreferrer");
    }
    expect(screen.getByRole("link", { name: "Contato" })).not.toHaveAttribute("target");
  });
});
