"use client";

import { useState, useSyncExternalStore } from "react";
import { whatsappHref } from "@/content/whatsapp";
import { cx } from "@/lib/cx";

export const COMPARTILHAR_COPY = {
  whatsapp: "Compartilhar no WhatsApp",
  copiar: "Copiar link",
  copiado: "Link copiado",
  falhou: "Não foi possível copiar o link.",
} as const;

/** Mensagem do WhatsApp: o título e o endereço do artigo. */
export function mensagemDeCompartilhar(titulo: string, url: string) {
  return `${titulo} ${url}`;
}

function semAssinatura() {
  return () => {};
}

const BOTAO =
  "inline-flex size-11 shrink-0 items-center justify-center rounded-full border border-surface bg-raised text-(--color-text) transition-colors duration-300 hover:border-(--color-accent-text) hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--color-accent-text)";

type CompartilharArtigoProps = {
  titulo: string;
  /** Endereço absoluto do artigo. */
  url: string;
  className?: string;
};

/**
 * Os dois botões redondos ao lado do artigo, como a captura (BP-04, AC 11 e 12; Q48).
 * "Compartilhar no WhatsApp" é um link comum (`wa.me` sem número, com o título e o endereço)
 * e funciona sem JavaScript. "Copiar link" só aparece depois de montar e anuncia o resultado
 * numa região `aria-live`.
 */
export function CompartilharArtigo({ titulo, url, className }: CompartilharArtigoProps) {
  // Falso no HTML do servidor e na hidratação; verdadeiro depois de montar no navegador.
  const montado = useSyncExternalStore(
    semAssinatura,
    () => true,
    () => false,
  );
  const [aviso, setAviso] = useState("");

  async function copiar() {
    try {
      await navigator.clipboard.writeText(url);
      setAviso(COMPARTILHAR_COPY.copiado);
    } catch {
      setAviso(COMPARTILHAR_COPY.falhou);
    }
  }

  return (
    <div data-compartilhar="" className={cx("flex flex-wrap items-center gap-3", className)}>
      <a
        href={whatsappHref("", mensagemDeCompartilhar(titulo, url))}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={COMPARTILHAR_COPY.whatsapp}
        title={COMPARTILHAR_COPY.whatsapp}
        className={BOTAO}
      >
        {/* Balão de conversa. */}
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M20 11.5a8 8 0 0 1-11.6 7.1L4 20l1.4-4.2A8 8 0 1 1 20 11.5Z" />
        </svg>
      </a>
      {montado && (
        <button
          type="button"
          onClick={copiar}
          aria-label={COMPARTILHAR_COPY.copiar}
          title={COMPARTILHAR_COPY.copiar}
          className={BOTAO}
        >
          {/* Elo de corrente. */}
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
            aria-hidden="true"
          >
            <path d="M10 14a4.5 4.5 0 0 0 6.4 0l3-3a4.5 4.5 0 0 0-6.4-6.4l-1 1" />
            <path d="M14 10a4.5 4.5 0 0 0-6.4 0l-3 3a4.5 4.5 0 0 0 6.4 6.4l1-1" />
          </svg>
        </button>
      )}
      <p
        role="status"
        aria-live="polite"
        data-compartilhar-aviso=""
        className="m-0 font-ui text-[0.9375rem] text-muted"
      >
        {aviso}
      </p>
    </div>
  );
}
