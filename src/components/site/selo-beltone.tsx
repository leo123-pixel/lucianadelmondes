import Image from "next/image";
import { cx } from "@/lib/cx";

type Artwork = { src: string; alt: string; width: number; height: number };

type SeloBeltoneProps = {
  /** Arte oficial do distribuidor (docs/beltone/, C-04). Sem ela, o placeholder. */
  artwork?: Artwork;
  className?: string;
};

/**
 * Selo "Representante oficial Beltone". Fica sempre num bloco próprio, sem recolorir a
 * arte nem encostar na logo Plenitude (regra de marca).
 */
export function SeloBeltone({ artwork, className }: SeloBeltoneProps) {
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

  return (
    <span
      data-selo-beltone=""
      data-placeholder=""
      className={cx(
        "inline-flex items-center self-start rounded-pill border border-ouro/50 px-4 py-2.5 font-ui text-eyebrow tracking-[0.2em] text-(--color-text) uppercase",
        className,
      )}
    >
      [Selo oficial Beltone]
    </span>
  );
}
