/**
 * Auditoria do HTML de um e-mail (NT-01 AC 7), para os testes: tamanho do texto de leitura,
 * contraste AA de cada cor de texto sobre o fundo dela e o ouro nunca como texto.
 */

function channel(value: number) {
  const c = value / 255;
  return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
}

function rgb(value: string): [number, number, number] | null {
  const match = /rgba?\((\d+),\s*(\d+),\s*(\d+)/.exec(value);
  if (match) return [Number(match[1]), Number(match[2]), Number(match[3])];
  const hex = /^#([0-9a-f]{6})$/i.exec(value.trim());
  if (hex) {
    const n = parseInt(hex[1], 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  return null;
}

function luminance([r, g, b]: [number, number, number]) {
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
}

export function contrast(a: string, b: string): number {
  const la = luminance(rgb(a)!);
  const lb = luminance(rgb(b)!);
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
}

function backgroundOf(element: Element): string {
  for (let node: Element | null = element; node; node = node.parentElement) {
    const bg = (node as HTMLElement).style?.backgroundColor;
    if (bg) return bg;
  }
  return "#ffffff";
}

export type StyleAudit = {
  /** Tamanhos de fonte (px) fora do logotipo. */
  fontSizes: number[];
  /** Cada cor de texto com o fundo dela e o contraste. */
  pairs: Array<{ color: string; background: string; ratio: number }>;
};

export function auditStyles(html: string): StyleAudit {
  const doc = new DOMParser().parseFromString(html, "text/html");
  const fontSizes: number[] = [];
  const pairs: StyleAudit["pairs"] = [];
  for (const element of Array.from(doc.body.querySelectorAll<HTMLElement>("*"))) {
    const size = element.style.fontSize;
    if (size && !element.closest("[data-logo]")) fontSizes.push(parseFloat(size));
    const color = element.style.color;
    if (color && element.textContent?.trim()) {
      const background = backgroundOf(element);
      pairs.push({ color, background, ratio: contrast(color, background) });
    }
  }
  const bodyColor = doc.body.style.color;
  if (bodyColor) {
    const background = backgroundOf(doc.body);
    pairs.push({ color: bodyColor, background, ratio: contrast(bodyColor, background) });
  }
  return { fontSizes, pairs };
}

/** Texto visível do HTML, um espaço entre os nós de texto, com os espaços normalizados. */
export function visibleText(html: string): string {
  const doc = new DOMParser().parseFromString(html, "text/html");
  doc.querySelectorAll("[data-skip-in-text]").forEach((node) => node.remove());
  const walker = doc.createTreeWalker(doc.body, NodeFilter.SHOW_TEXT);
  const parts: string[] = [];
  for (let node = walker.nextNode(); node; node = walker.nextNode())
    parts.push(node.nodeValue ?? "");
  return parts.join(" ").replace(/\s+/g, " ").trim();
}
