import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { SITE } from "@/content/site";
import { Footer } from "./footer";

function identification() {
  return document.querySelector("[data-identificacao]")?.textContent;
}

describe("footer", () => {
  it("shows the footer variant of the logo", () => {
    render(<Footer settings={SITE} />);
    const footer = screen.getByRole("contentinfo");
    const logo = within(footer).getByRole("img", { name: "Plenitude Centro Auditivo" });
    expect(logo).toHaveAttribute("data-logo-variant", "rodape");
    expect(logo).toHaveClass("h-[72px]");
    expect(
      within(footer).getByRole("link", { name: "Plenitude Centro Auditivo, início" }),
    ).toHaveAttribute("href", "/");
  });

  it("shows the CFFa identification line", () => {
    render(<Footer settings={SITE} />);
    expect(identification()).toBe(
      "Plenitude Centro Auditivo · CNPJ 66.299.768/0001-16 · Luciana Delmondes, Fonoaudióloga",
    );
    expect(screen.getByRole("contentinfo")).not.toHaveTextContent(/Dra\.?/);
  });

  it("appends the CRFa only when show_crfa is on", () => {
    const { rerender } = render(<Footer settings={{ ...SITE, crfa: "5-12345" }} />);
    expect(identification()).not.toContain("CRFa");

    rerender(<Footer settings={{ ...SITE, crfa: "5-12345", show_crfa: true }} />);
    expect(identification()).toBe(
      "Plenitude Centro Auditivo · CNPJ 66.299.768/0001-16 · Luciana Delmondes, Fonoaudióloga, CRFa 5-12345",
    );

    // Flag ligada sem número cadastrado: nada de "CRFa" solto.
    rerender(<Footer settings={{ ...SITE, crfa: null, show_crfa: true }} />);
    expect(identification()).not.toContain("CRFa");
  });

  it("appends Especialista em Audiologia only when the flag is on", () => {
    const { rerender } = render(<Footer settings={SITE} />);
    expect(screen.getByRole("contentinfo")).not.toHaveTextContent("Especialista em Audiologia");

    rerender(<Footer settings={{ ...SITE, show_specialist_title: true }} />);
    expect(identification()).toBe(
      "Plenitude Centro Auditivo · CNPJ 66.299.768/0001-16 · Luciana Delmondes, Fonoaudióloga · Especialista em Audiologia",
    );
  });

  it("renders the Beltone block apart from the logo", () => {
    render(<Footer settings={SITE} />);
    const beltone = screen.getByText("Representante oficial Beltone");
    const block = beltone.closest("[data-beltone-block]");
    expect(block).not.toBeNull();

    const logo = screen.getByRole("link", { name: "Plenitude Centro Auditivo, início" });
    const brand = logo.closest("[data-footer-brand]");
    expect(brand).not.toBeNull();
    // Nenhum dos dois contém o outro.
    expect(brand).not.toContainElement(beltone);
    expect(block).not.toContainElement(logo);
    expect(within(block as HTMLElement).queryByRole("img")).toBeNull();
  });

  it("shows the teleconsulta line", () => {
    render(<Footer settings={SITE} />);
    const linha = screen.getByText("Teleconsulta para todo o MS");
    // Na coluna Atendimento, junto do WhatsApp e do endereço.
    const coluna = linha.closest("[data-footer-atendimento]");
    expect(coluna).not.toBeNull();
    expect(coluna).toContainElement(screen.getByRole("link", { name: /WhatsApp/ }));
    expect(coluna).toHaveTextContent("Rua da Paz, 468");
  });
});
