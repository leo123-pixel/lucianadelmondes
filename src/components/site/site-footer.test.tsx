import { render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { SITE } from "@/content/site";
import { SiteFooterContent } from "./site-footer";

afterEach(() => vi.restoreAllMocks());

describe("site footer", () => {
  it("renders the settings it reads", async () => {
    // Valores que só existem no banco chegam ao rodapé.
    render(
      await SiteFooterContent({
        fetcher: async () => ({
          phone_mobile: "(67) 98888-7777",
          whatsapp: "5567988887777",
          crfa: "5-12345",
          show_crfa: true,
        }),
      }),
    );
    const whatsapp = screen.getByRole("link", { name: "WhatsApp (67) 98888-7777" });
    expect(whatsapp).toHaveAttribute("href", "https://wa.me/5567988887777");
    expect(document.querySelector("[data-identificacao]")).toHaveTextContent(
      "Luciana Delmondes, Fonoaudióloga, CRFa 5-12345",
    );
  });

  it("falls back to site content when the database fails", async () => {
    vi.spyOn(console, "warn").mockImplementation(() => {});
    render(
      await SiteFooterContent({
        fetcher: async () => {
          throw new Error("banco fora");
        },
      }),
    );
    expect(screen.getByRole("link", { name: `WhatsApp ${SITE.phone_mobile}` })).toHaveAttribute(
      "href",
      `https://wa.me/${SITE.whatsapp}`,
    );
    expect(document.querySelector("[data-identificacao]")).toHaveTextContent(
      "Plenitude Centro Auditivo · CNPJ 66.299.768/0001-16 · Luciana Delmondes, Fonoaudióloga",
    );
  });
});
