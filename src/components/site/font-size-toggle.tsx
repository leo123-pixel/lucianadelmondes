"use client";

import { useSyncExternalStore } from "react";
import { cx } from "@/lib/cx";

export const FONT_SCALE_KEY = "plenitude:font-scale";

/** Roda no <head>, antes da primeira pintura: reaplica a escala escolhida (AD-018). */
export const FONT_SCALE_SCRIPT = `try{if(localStorage.getItem("${FONT_SCALE_KEY}")==="lg")document.documentElement.dataset.fontScale="lg"}catch(e){}`;

export function FontSizeScript() {
  return <script dangerouslySetInnerHTML={{ __html: FONT_SCALE_SCRIPT }} />;
}

function subscribe(onChange: () => void) {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributeFilter: ["data-font-scale"] });
  return () => observer.disconnect();
}

const isLarge = () => document.documentElement.dataset.fontScale === "lg";

/** Botão "A+": alterna a fonte raiz entre 100% e 112,5% e lembra a escolha. */
export function FontSizeToggle({ className }: { className?: string }) {
  const large = useSyncExternalStore(subscribe, isLarge, () => false);

  function toggle() {
    const root = document.documentElement;
    if (isLarge()) {
      delete root.dataset.fontScale;
      try {
        localStorage.removeItem(FONT_SCALE_KEY);
      } catch {}
    } else {
      root.dataset.fontScale = "lg";
      try {
        localStorage.setItem(FONT_SCALE_KEY, "lg");
      } catch {}
    }
  }

  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={large}
      aria-label="A+, aumentar o tamanho do texto"
      title={large ? "Voltar o texto ao tamanho normal" : "Aumentar o tamanho do texto"}
      className={cx(
        "inline-flex size-11 shrink-0 items-center justify-center rounded-full border border-(--color-accent-text)/50 font-ui text-[0.9375rem] font-medium text-accent transition-colors hover:border-(--color-accent-text) focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-(--color-accent-text) aria-pressed:bg-(--color-accent-text) aria-pressed:text-(--color-surface)",
        className,
      )}
    >
      A+
    </button>
  );
}
