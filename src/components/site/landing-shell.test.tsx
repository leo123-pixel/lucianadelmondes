import { render, screen, within } from "@testing-library/react";
import type { ReactNode } from "react";
import { describe, expect, it, vi } from "vitest";
import { SITE } from "@/content/site";
import { LandingShell } from "./landing-shell";

vi.mock("next/navigation", () => ({ usePathname: () => "/agendar" }));
vi.mock("@/components/site/com-settings", () => ({
  ComSettings: ({ children }: { children: (s: typeof SITE) => ReactNode }) => children(SITE),
}));
vi.mock("@/components/site/site-shell", () => ({
  FloatingWhatsApp: () => (
    <a href="https://wa.me/5567991272015" data-flutuante="" aria-label="WhatsApp" />
  ),
}));

describe("landing shell", () => {
  it("shows the logo without a link the phone and no menu", () => {
    render(<LandingShell>conteúdo</LandingShell>);
    const header = screen.getByRole("banner");
    expect(within(header).queryByRole("navigation")).toBeNull();
    // A logo não leva a lugar nenhum: o único link do topo é o telefone.
    const links = within(header).getAllByRole("link");
    expect(links).toHaveLength(1);
    expect(links[0]).toHaveAccessibleName("(67) 99127-2015");
    expect(links[0]).toHaveAttribute("href", "tel:+5567991272015");
    expect(screen.getByRole("main")).toHaveTextContent("conteúdo");
  });

  it("puts the label before the phone number", () => {
    render(<LandingShell phoneLabel="Prefere conversar?">conteúdo</LandingShell>);
    const phone = within(screen.getByRole("banner")).getByRole("link");
    expect(phone).toHaveAccessibleName("Prefere conversar? (67) 99127-2015");
    expect(phone).toHaveAttribute("href", "tel:+5567991272015");
  });

  it("shows the identification line the privacy policy and the floating whatsapp", () => {
    render(<LandingShell>conteúdo</LandingShell>);
    const footer = screen.getByRole("contentinfo");
    expect(footer).toHaveTextContent(
      "Plenitude Centro Auditivo · CNPJ 66.299.768/0001-16 · Luciana Delmondes, Fonoaudióloga",
    );
    expect(within(footer).getByRole("link", { name: "Política de privacidade" })).toHaveAttribute(
      "href",
      "/privacidade",
    );
    expect(document.querySelector("[data-flutuante]")).toHaveAttribute(
      "href",
      "https://wa.me/5567991272015",
    );
  });
});
