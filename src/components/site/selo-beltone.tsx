import Image from "next/image";
import { cx } from "@/lib/cx";

type Artwork = { src: string; alt: string; width: number; height: number };

type SeloBeltoneProps = {
  /** Selo do distribuidor, se um dia vier (C-04). Sem ele, o logo oficial Beltone. */
  artwork?: Artwork;
  /** A superfície onde o selo fica: o logo branco no escuro, o azul no claro. */
  tom?: "escuro" | "claro";
  className?: string;
};

/** Logo oficial da página de logos da Beltone, sem alteração (public/beltone/FONTES.md). */
const LOGOS = {
  escuro: { src: "/beltone/logo/beltone-branco.png", width: 1928, height: 357 },
  claro: { src: "/beltone/logo/beltone-azul.png", width: 1928, height: 357 },
} as const;

/**
 * Selo "Representante oficial Beltone": o logo oficial e a legenda, num bloco próprio,
 * sem recolorir a arte nem encostar na logo Plenitude (regra de marca).
 */
export function SeloBeltone({ artwork, tom = "escuro", className }: SeloBeltoneProps) {
  if (artwork) {
    return (
      <Image
        src={artwork.src}
        alt={artwork.alt}
        width={artwork.width}
        height={artwork.height}
        className={cx("h-auto", className)}
        data-selo-beltone=""
      />
    );
  }

  const logo = LOGOS[tom];
  return (
    <span
      data-selo-beltone=""
      className={cx("inline-flex items-center gap-3 self-start", className)}
    >
      <Image
        src={logo.src}
        alt="Beltone"
        width={logo.width}
        height={logo.height}
        className="h-6 w-auto"
      />
      <span className="font-ui text-eyebrow tracking-[0.2em] text-(--color-text) uppercase">
        Representante oficial
      </span>
    </span>
  );
}
