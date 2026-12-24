import AxeBuilder from "@axe-core/playwright";
import type { Page } from "@playwright/test";

/**
 * Alvos visíveis menores que 44 × 44 px e textos de leitura visíveis menores que 18 px. Os
 * rótulos curtos em caixa alta da marca (botões, nomes de campo e títulos de cartão, no
 * token `text-ui` do Manual) não são texto de leitura e ficam fora da medida.
 */
export function medir(page: Page) {
  return page.evaluate(() => {
    const visivel = (el: Element) => {
      const r = el.getBoundingClientRect();
      const s = getComputedStyle(el);
      // Um elemento só para o leitor de tela (`sr-only`) mede 1 × 1 px.
      return r.width > 1 && r.height > 1 && s.visibility !== "hidden" && s.display !== "none";
    };
    const alvos = [
      ...document.querySelectorAll(
        "a[href], button, select, input:not([type=hidden]):not([type=radio])",
      ),
      // O alvo de um rádio é o rótulo inteiro.
      ...[...document.querySelectorAll("input[type=radio]")].map((r) => r.closest("label") ?? r),
    ]
      .filter(visivel)
      .map((el) => ({ el, r: el.getBoundingClientRect() }))
      .filter(({ r }) => r.width < 44 || r.height < 44)
      .map(({ el, r }) => `${el.textContent?.trim()} ${r.width}x${r.height}`);
    const textos: string[] = [];
    const andar = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    for (let n = andar.nextNode(); n; n = andar.nextNode()) {
      const pai = n.parentElement;
      if (!pai || !n.textContent?.trim() || !visivel(pai)) continue;
      if (pai.closest("script, style, next-route-announcer, [aria-hidden='true']")) continue;
      const estilo = getComputedStyle(pai);
      const px = parseFloat(estilo.fontSize);
      if (px < 18 && estilo.textTransform !== "uppercase")
        textos.push(`${n.textContent.trim()} ${px}px`);
    }
    return { alvos, textos };
  });
}

/** Quantos pixels a página passa da largura da janela. */
export const larguraExtra = (page: Page) =>
  page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);

/** O axe com as regras WCAG 2.1 A e AA. */
export const violacoes = (page: Page) =>
  new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze();
