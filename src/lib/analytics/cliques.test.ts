import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { ouvirCliques } from "./cliques";

let parar: () => void;
const semNavegar = (e: Event) => e.preventDefault();

beforeEach(() => {
  delete window.dataLayer;
  document.body.innerHTML = "";
  parar = ouvirCliques();
  document.addEventListener("click", semNavegar);
});

afterEach(() => {
  parar();
  document.removeEventListener("click", semNavegar);
  delete window.dataLayer;
});

function clicar(href: string, path: string) {
  window.history.replaceState(null, "", path);
  const a = document.createElement("a");
  a.href = href;
  a.textContent = "link";
  document.body.appendChild(a);
  a.click();
  a.remove();
}

describe("cliques", () => {
  it("a click on a clinic whatsapp link tracks whatsapp_click with the path", () => {
    clicar("https://wa.me/5567991272015?text=Ol%C3%A1!", "/aparelhos-auditivos/beltone-serene");
    clicar("https://wa.me/5567991272015", "/contato");
    expect(window.dataLayer).toEqual([
      { event: "whatsapp_click", path: "/aparelhos-auditivos/beltone-serene" },
      { event: "whatsapp_click", path: "/contato" },
    ]);
  });

  it("a click on the booking shortcut counts as whatsapp_click", () => {
    clicar("/whatsapp", "/servicos");
    expect(window.dataLayer).toEqual([{ event: "whatsapp_click", path: "/servicos" }]);
  });

  it("the share on whatsapp link is not a contact", () => {
    // O "Compartilhar no WhatsApp" do artigo: wa.me sem número.
    clicar("https://wa.me/?text=Um%20artigo%20https%3A%2F%2Fexemplo.com", "/blog/um-artigo");
    clicar("https://instagram.com/lucianacdelmondes", "/");
    clicar("/agendar", "/");
    expect(window.dataLayer ?? []).toEqual([]);
  });

  it("a click on a phone link tracks phone_click with the path and the line", () => {
    clicar("tel:+5567991272015", "/contato");
    clicar("tel:+556733019858", "/");
    // Sem o +55, pelo número de dígitos nacionais.
    clicar("tel:67991272015", "/lp/avaliacao-auditiva");
    clicar("tel:6733019858", "/agendar");
    expect(window.dataLayer).toEqual([
      { event: "phone_click", path: "/contato", line: "mobile" },
      { event: "phone_click", path: "/", line: "landline" },
      { event: "phone_click", path: "/lp/avaliacao-auditiva", line: "mobile" },
      { event: "phone_click", path: "/agendar", line: "landline" },
    ]);
  });
});
