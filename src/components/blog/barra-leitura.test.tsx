import { act, render } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { BarraLeitura, progressoDeLeitura } from "./barra-leitura";

const JANELA = 800;

/** `prefers-reduced-motion` simulado: o navegador do teste não avalia media queries. */
function simularMovimento(reduzido: boolean) {
  Object.defineProperty(window, "matchMedia", {
    configurable: true,
    value: (query: string) => ({
      matches: query === "(prefers-reduced-motion: reduce)" && reduzido,
      media: query,
      addEventListener: () => {},
      removeEventListener: () => {},
    }),
  });
}

/** O texto do artigo com 2800 px de altura, com o topo em `top` na janela. */
function textoEm(top: number) {
  const texto = document.getElementById("texto-do-artigo")!;
  texto.getBoundingClientRect = () =>
    ({
      top,
      height: 2800,
      bottom: top + 2800,
      left: 0,
      right: 0,
      width: 0,
      x: 0,
      y: top,
    }) as DOMRect;
}

function preenchimento() {
  return document.querySelector<HTMLElement>("[data-barra-leitura-progresso]")!;
}

beforeEach(() => {
  Object.defineProperty(window, "innerHeight", { configurable: true, value: JANELA });
  const texto = document.createElement("article");
  texto.id = "texto-do-artigo";
  document.body.append(texto);
});

afterEach(() => {
  document.getElementById("texto-do-artigo")?.remove();
  Reflect.deleteProperty(window, "matchMedia");
});

describe("blog barra leitura", () => {
  it("fills in proportion to the text passed", () => {
    const rect = (top: number) => ({ top, height: 2800 });
    // Antes do texto: o topo ainda abaixo do topo da janela.
    expect(progressoDeLeitura(rect(600), JANELA)).toBe(0);
    expect(progressoDeLeitura(rect(0), JANELA)).toBe(0);
    // O percurso é a altura do texto menos a janela: 2000 px.
    expect(progressoDeLeitura(rect(-500), JANELA)).toBe(0.25);
    expect(progressoDeLeitura(rect(-1000), JANELA)).toBe(0.5);
    // Fim do texto no pé da janela: cheia.
    expect(progressoDeLeitura(rect(-2000), JANELA)).toBe(1);
    // Depois do texto continua cheia, nunca passa de 1 nem fica abaixo de 0.
    expect(progressoDeLeitura(rect(-3500), JANELA)).toBe(1);
    expect(progressoDeLeitura(rect(5000), JANELA)).toBe(0);
    // Texto que cabe inteiro na janela: cheia assim que o fim aparece, vazia antes.
    expect(progressoDeLeitura({ top: 200, height: 500 }, JANELA)).toBe(1);
    expect(progressoDeLeitura({ top: 400, height: 500 }, JANELA)).toBe(0);

    // Na tela: a barra acompanha a rolagem.
    simularMovimento(false);
    textoEm(600);
    render(<BarraLeitura />);
    expect(preenchimento().style.transform).toBe("scaleX(0)");
    textoEm(-1000);
    act(() => {
      window.dispatchEvent(new Event("scroll"));
    });
    expect(preenchimento().style.transform).toBe("scaleX(0.5)");
    textoEm(-2000);
    act(() => {
      window.dispatchEvent(new Event("scroll"));
    });
    expect(preenchimento().style.transform).toBe("scaleX(1)");
  });

  it("is decorative and only renders after mounting", () => {
    // O HTML do servidor é o que fica sem JavaScript: sem barra.
    expect(renderToString(<BarraLeitura />)).toBe("");

    simularMovimento(false);
    textoEm(600);
    render(<BarraLeitura />);
    const barra = document.querySelector("[data-barra-leitura]")!;
    expect(barra).toHaveAttribute("aria-hidden", "true");
    expect(barra).toHaveClass("fixed", "h-[2px]", "pointer-events-none");
  });

  it("sits on the base of the site header", () => {
    simularMovimento(false);
    textoEm(600);
    const cabecalho = document.createElement("header");
    cabecalho.setAttribute("data-cabecalho-site", "");
    cabecalho.getBoundingClientRect = () => ({ top: 0, bottom: 75, height: 75 }) as DOMRect;
    document.body.append(cabecalho);
    const { unmount } = render(<BarraLeitura />);
    expect(document.querySelector<HTMLElement>("[data-barra-leitura]")!.style.top).toBe("75px");
    unmount();
    cabecalho.remove();

    // Sem o cabeçalho do site, no topo da janela.
    render(<BarraLeitura />);
    expect(document.querySelector<HTMLElement>("[data-barra-leitura]")!.style.top).toBe("0px");
  });

  it("changes with no transition under reduced motion", () => {
    simularMovimento(true);
    textoEm(600);
    const { unmount } = render(<BarraLeitura />);
    expect(preenchimento().style.transition).toBe("none");
    unmount();

    simularMovimento(false);
    render(<BarraLeitura />);
    expect(preenchimento().style.transition).toBe("transform 150ms linear");
  });
});
