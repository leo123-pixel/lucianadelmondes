import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { _reiniciarFerramentas } from "@/lib/analytics/ferramentas";
import { Medicao } from "./medicao";
import { PhoneLink } from "./phone-link";
import { WhatsAppButton } from "./whatsapp-button";

let pathname = "/aparelhos-auditivos";
vi.mock("next/navigation", () => ({
  usePathname: () => pathname,
  useSearchParams: () => new URLSearchParams(),
}));

/** O caminho da página aberta, que o ouvinte lê de `location`. */
function abrir(path: string) {
  pathname = path;
  window.history.replaceState(null, "", path);
}

/** Cliques não navegam no jsdom. */
const semNavegar = (e: Event) => e.preventDefault();

beforeEach(() => {
  _reiniciarFerramentas();
  document.addEventListener("click", semNavegar);
});

afterEach(() => {
  document.removeEventListener("click", semNavegar);
  delete window.dataLayer;
});

/** Casos que estavam em whatsapp-button.test.tsx e phone-link.test.tsx, antes do E13. */
describe("whatsapp button", () => {
  it("tracks whatsapp_click with the path", () => {
    abrir("/aparelhos-auditivos");
    render(
      <>
        <Medicao />
        <WhatsAppButton phone="5567991272015" />
      </>,
    );
    const link = screen.getByRole("link", { name: "Conversar no WhatsApp" });
    // Sem clique, nenhum evento.
    expect(window.dataLayer ?? []).toEqual([]);
    fireEvent.click(link);
    expect(window.dataLayer).toEqual([{ event: "whatsapp_click", path: "/aparelhos-auditivos" }]);
  });
});

describe("phone link", () => {
  it("tracks phone_click with path and line", () => {
    abrir("/contato");
    render(
      <>
        <Medicao />
        <PhoneLink phone="(67) 99127-2015" line="mobile" />
        <PhoneLink phone="(67) 3301-9858" line="landline" variant="outline">
          Ligar para o fixo
        </PhoneLink>
      </>,
    );
    const mobile = screen.getByRole("link", { name: "(67) 99127-2015" });
    const landline = screen.getByRole("link", { name: "Ligar para o fixo" });

    // Sem clique, nenhum evento; cada clique registra caminho e linha.
    expect(window.dataLayer ?? []).toEqual([]);
    fireEvent.click(mobile);
    fireEvent.click(landline);
    expect(window.dataLayer).toEqual([
      { event: "phone_click", path: "/contato", line: "mobile" },
      { event: "phone_click", path: "/contato", line: "landline" },
    ]);
  });
});

describe("medicao", () => {
  it("counts each click once on any link of the page, even outside the components", () => {
    abrir("/servicos");
    const { unmount } = render(
      <>
        <Medicao />
        <a href="https://wa.me/5567991272015?text=Ol%C3%A1">
          <span>WhatsApp no texto</span>
        </a>
        <a href="tel:+556733019858">Fixo</a>
        <a href="/contato">Contato</a>
      </>,
    );
    // Clique num filho do link também conta; link comum não.
    fireEvent.click(screen.getByText("WhatsApp no texto"));
    fireEvent.click(screen.getByRole("link", { name: "Fixo" }));
    fireEvent.click(screen.getByRole("link", { name: "Contato" }));
    expect(window.dataLayer).toEqual([
      { event: "whatsapp_click", path: "/servicos" },
      { event: "phone_click", path: "/servicos", line: "landline" },
    ]);
    // Sem Medicao montada, o ouvinte sai.
    unmount();
    render(<a href="tel:+5567991272015">Celular</a>);
    fireEvent.click(screen.getByRole("link", { name: "Celular" }));
    expect(window.dataLayer).toHaveLength(2);
  });
});
