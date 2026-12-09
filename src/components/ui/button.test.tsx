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

    // Sem href, um botão de verdade que não envia formulário por engano.
    const button = screen.getByRole("button", { name: "Enviar" });
    expect(button).toHaveAttribute("type", "button");
    expect(button).toHaveAttribute("data-variant", "outline");
  });
});
