import Image from "next/image";
import { Card } from "@/components/ui/card";

type FotoModelo = { src: string; alt: string };

/**
 * Dados do cartão de um modelo. Não existe campo de preço, nem aqui nem em
 * `hearing_aid_models` (CFFa): o tipo é a barreira.
 */
export type CardModeloProps = {
  slug: string;
  nome: string;
  /** Rótulo curto acima do nome, como "Lançamento" ou "Recarregável". */
  rotulo?: string;
  resumo: string;
  /** Foto oficial Beltone autorizada. Sem ela, o placeholder. */
  foto?: FotoModelo;
};

/** Cartão da vitrine de aparelhos. O cartão inteiro leva à página do modelo. */
export function CardModelo({ slug, nome, rotulo, resumo, foto }: CardModeloProps) {
  return (
    <Card tone="dark" flush goldBorder href={`/aparelhos-auditivos/${slug}`}>
      <div className="relative flex aspect-4/3 items-center justify-center bg-radial-[90%_90%_at_50%_40%] from-grafite-medio to-grafite p-6 text-center">
        {foto ? (
          <Image
            src={foto.src}
            alt={foto.alt}
            fill
            sizes="(min-width: 1024px) 33vw, 100vw"
            className="object-contain p-6"
          />
        ) : (
          <span
            data-placeholder=""
            className="font-ui text-eyebrow tracking-[0.12em] text-cinza-nevoa uppercase"
          >
            [Foto oficial Beltone: {nome}]
          </span>
        )}
      </div>
      <div className="flex flex-col gap-3 p-8">
        {rotulo && (
          <span className="font-ui text-eyebrow tracking-[0.24em] text-accent uppercase">
            {rotulo}
          </span>
        )}
        <h3 className="m-0 text-card-title">{nome}</h3>
        <p className="m-0 text-body-sm text-muted">{resumo}</p>
        <span className="font-ui text-ui tracking-[0.2em] text-accent uppercase" data-cta-modelo="">
          Quero conhecer{" "}
          <span
            aria-hidden="true"
            className="inline-block transition-transform group-hover:translate-x-1"
          >
            →
          </span>
        </span>
      </div>
    </Card>
  );
}
