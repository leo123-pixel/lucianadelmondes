import { fireEvent, render, screen } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { afterEach, describe, expect, it } from "vitest";
import { CompartilharArtigo } from "./compartilhar-artigo";

const titulo = "5 sinais de que você não está ouvindo bem";
const url = "https://plenitudecentroauditivo.com.br/blog/5-sinais-de-que-voce-nao-esta-ouvindo-bem";

/** Área de transferência simulada: guarda o texto copiado, ou recusa a cópia. */
function simularAreaDeTransferencia(recusa = false) {
  const area = { texto: "" };
  Object.defineProperty(navigator, "clipboard", {
    configurable: true,
    value: {
      writeText: async (texto: string) => {
        if (recusa) throw new DOMException("Sem permissão", "NotAllowedError");
        area.texto = texto;
      },
    },
  });
  return area;
}

afterEach(() => {
  Reflect.deleteProperty(navigator, "clipboard");
});

describe("blog compartilhar", () => {
  it("opens wa.me with the title and the address", () => {
    render(<CompartilharArtigo titulo={titulo} url={url} />);
    const link = screen.getByRole("link", { name: "Compartilhar no WhatsApp" });
    const href = new URL(link.getAttribute("href")!);
    expect(`${href.origin}${href.pathname}`).toBe("https://wa.me/");
    expect(href.searchParams.get("text")).toBe(`${titulo} ${url}`);
    expect(link.getAttribute("href")).toBe(
      `https://wa.me/?text=${encodeURIComponent(`${titulo} ${url}`)}`,
    );
    expect(link).toHaveAttribute("target", "_blank");
    expect(link).toHaveAttribute("rel", "noopener noreferrer");
  });

  it("copies the address and announces link copiado", async () => {
    const area = simularAreaDeTransferencia();
    render(<CompartilharArtigo titulo={titulo} url={url} />);
    const aviso = screen.getByRole("status");
    expect(aviso).toHaveAttribute("aria-live", "polite");
    expect(aviso).toBeEmptyDOMElement();

    fireEvent.click(screen.getByRole("button", { name: "Copiar link" }));

    expect(await screen.findByText("Link copiado")).toBe(aviso);
    expect(area.texto).toBe(url);
  });

  it("announces when the copy fails", async () => {
    const area = simularAreaDeTransferencia(true);
    render(<CompartilharArtigo titulo={titulo} url={url} />);

    fireEvent.click(screen.getByRole("button", { name: "Copiar link" }));

    expect(await screen.findByText("Não foi possível copiar o link.")).toBe(
      screen.getByRole("status"),
    );
    expect(screen.queryByText("Link copiado")).toBeNull();
    expect(area.texto).toBe("");
  });

  it("renders the whatsapp link without javascript and copiar link only after mounting", () => {
    // O HTML do servidor é o que fica sem JavaScript.
    const html = renderToString(<CompartilharArtigo titulo={titulo} url={url} />);
    const doc = new DOMParser().parseFromString(html, "text/html");
    const link = doc.querySelector('a[aria-label="Compartilhar no WhatsApp"]');
    expect(link?.getAttribute("href")).toBe(
      `https://wa.me/?text=${encodeURIComponent(`${titulo} ${url}`)}`,
    );
    expect(doc.querySelector("button")).toBeNull();
    expect(html).not.toContain("Copiar link");

    render(<CompartilharArtigo titulo={titulo} url={url} />);
    expect(screen.getByRole("button", { name: "Copiar link" })).toBeVisible();
  });
});
