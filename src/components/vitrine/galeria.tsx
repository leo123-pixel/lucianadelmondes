"use client";

import Image from "next/image";
import { useState } from "react";
import type { ModelPhoto } from "@/lib/catalog/models";
import { cx } from "@/lib/cx";

/**
 * Galeria da página do modelo (AP-03, AC 10): a foto grande e as miniaturas, cada uma com
 * o texto alternativo. As fotos do kit têm fundo branco: o painel é branco (AD-028). Sem
 * foto, o marcador "[Foto oficial <nome>]". Sem JavaScript, fica a primeira foto.
 */
export function Galeria({ nome, fotos }: { nome: string; fotos: ModelPhoto[] }) {
  const [atual, setAtual] = useState(0);
  const foto = fotos[atual] ?? fotos[0];

  return (
    <div className="flex flex-col gap-3.5" data-galeria="">
      <div
        className={cx(
          "relative flex aspect-square items-center justify-center overflow-hidden rounded-card border border-ouro/25 p-8 text-center",
          foto
            ? "bg-(--painel-foto-beltone)"
            : "bg-radial-[90%_90%_at_50%_40%] from-grafite-medio to-grafite",
        )}
      >
        {foto ? (
          <Image
            key={foto.src}
            src={foto.src}
            alt={foto.alt}
            fill
            priority
            sizes="(min-width: 1024px) 45vw, 100vw"
            className="object-contain p-10"
          />
        ) : (
          <span
            data-placeholder=""
            className="font-ui text-eyebrow tracking-[0.12em] text-cinza-nevoa uppercase"
          >
            [Foto oficial {nome}]
          </span>
        )}
      </div>
      {fotos.length > 1 && (
        <ul className="m-0 grid list-none grid-cols-4 gap-3 p-0">
          {fotos.map((f, i) => (
            <li key={f.src}>
              <button
                type="button"
                onClick={() => setAtual(i)}
                aria-pressed={i === atual}
                aria-label={`Ver foto: ${f.alt}`}
                className={cx(
                  "relative block aspect-square w-full overflow-hidden rounded-card-sm border bg-(--painel-foto-beltone) focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-(--color-accent-text)",
                  i === atual ? "border-ouro" : "border-(--color-border) hover:border-ouro/60",
                )}
              >
                <Image src={f.src} alt="" fill sizes="10vw" className="object-contain p-2" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
