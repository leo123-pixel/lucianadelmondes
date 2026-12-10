import Link from "next/link";
import { Destaque } from "@/components/ui/destaque";
import { cx } from "@/lib/cx";

type CardServicoProps = {
  numero: string;
  titulo: string;
  texto: string;
  /** Texto do celular, abaixo de 768 px, quando a captura encurta o do desktop. */
  textoCurto?: string;
  href: string;
  /** Cartão em destaque: pílula "Em destaque", título maior e o convite com seta. */
  destaque?: { convite: string };
  className?: string;
};

/**
 * Cartão de serviço da Home, sobre grafite. O cartão inteiro é um link.
 * No celular, o cartão comum fica compacto: só o título e a seta, numa linha.
 */
export function CardServico({
  numero,
  titulo,
  texto,
  textoCurto,
  href,
  destaque,
  className,
}: CardServicoProps) {
  if (destaque) {
    return (
      <Link
        href={href}
        data-card-servico="destaque"
        data-surface="dark"
        className={cx(
          "group relative flex flex-col justify-between gap-4 overflow-hidden rounded-card border border-ouro/40 bg-linear-160 from-(--color-surface-featured) to-grafite to-70% p-7 text-off-white transition duration-500 hover:-translate-y-1.5 hover:border-ouro/75 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ouro md:min-h-[420px] md:gap-8 md:p-11",
          className,
        )}
      >
        {/* Área da foto sobre a parte direita do cartão, como a captura; a foto vem do ensaio. */}
        <div
          aria-hidden="true"
          data-foto-destaque=""
          className="pointer-events-none absolute top-7 right-0 bottom-0 left-[45%] border-t border-l border-cinza-nevoa/15 bg-radial-[70%_80%_at_70%_40%] from-grafite-medio/60 to-transparent md:top-11 md:left-[35%]"
        >
          <span className="absolute right-6 bottom-6 hidden font-ui text-[0.6875rem] tracking-[0.14em] text-cinza-nevoa uppercase lg:block">
            [Foto do ensaio: cabine de audiometria]
          </span>
        </div>
        <div className="relative flex items-center justify-between">
          <Destaque />
          <span
            data-numero=""
            className="hidden font-display text-[1.375rem] text-accent md:inline"
          >
            {numero}
          </span>
        </div>
        <div className="relative flex max-w-[32.5rem] flex-col gap-3 md:gap-4">
          <h3 className="m-0 text-[1.75rem] leading-[1.1] md:text-h3">{titulo}</h3>
          {textoCurto && (
            <p data-texto-curto="" className="m-0 text-body-sm text-muted md:hidden">
              {textoCurto}
            </p>
          )}
          <p
            data-texto=""
            className={cx(
              "m-0 text-body-sm text-muted md:text-[1.375rem] md:leading-[1.55]",
              textoCurto && "max-md:hidden",
            )}
          >
            {texto}
          </p>
          <span className="inline-flex items-center gap-2.5 font-ui text-[0.75rem] tracking-[0.2em] text-accent uppercase md:text-ui">
            {destaque.convite}
            <span
              aria-hidden="true"
              data-arrow=""
              className="transition-transform duration-300 group-hover:translate-x-1.5"
            >
              →
            </span>
          </span>
        </div>
      </Link>
    );
  }

  return (
    <Link
      href={href}
      data-card-servico="comum"
      data-surface="dark"
      className={cx(
        "group flex items-center justify-between gap-6 rounded-card-sm border border-cinza-nevoa/18 bg-raised px-7 py-6 text-off-white transition duration-500 hover:border-ouro/75 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ouro md:min-h-[340px] md:flex-col md:items-stretch md:rounded-card md:p-10 md:hover:-translate-y-1.5",
        className,
      )}
    >
      {/* Só a partir de 768 px: número e texto. No celular, o cartão é compacto. */}
      <span data-numero="" className="hidden font-display text-[1.375rem] text-accent md:block">
        {numero}
      </span>
      <div className="flex min-w-0 flex-1 items-center justify-between gap-3.5 md:flex-none md:flex-col md:items-stretch">
        <h3 className="m-0 min-w-0 text-[1.375rem] leading-[1.15] md:text-card-title">{titulo}</h3>
        <p data-texto="" className="m-0 hidden text-body text-muted md:block">
          {texto}
        </p>
        <span
          aria-hidden="true"
          data-arrow=""
          className="text-[1.375rem] leading-none text-accent transition-transform duration-300 group-hover:translate-x-1.5"
        >
          →
        </span>
      </div>
    </Link>
  );
}
