import Link from "next/link";
import { externalLinkProps, isExternalHref } from "@/content/agendamento";
import { cx } from "@/lib/cx";

type CardQueixaProps = {
  /** "01", "02"... em Cinzel, na cor de destaque da superfície. */
  numero: string;
  /** A queixa, em Cormorant 500, como a pessoa diria. */
  frase: string;
  /** Claro (o padrão) ou o cartão grafite que fecha a grade da Home. */
  tone?: "light" | "dark";
  /** Link com seta no fim do cartão escuro, como "Vamos entender juntos". Só a partir de 768 px: a captura do celular não o desenha. */
  link?: { href: string; label: string };
  /** Mostra o link também no celular: a Home tem o mesmo conteúdo em todas as larguras (AD-024). */
  linkNoCelular?: boolean;
  className?: string;
};

/**
 * Cartão "Você se identifica?" da Home. No celular, o número fica na linha da frase;
 * a partir de 768 px, acima dela.
 */
export function CardQueixa({
  numero,
  frase,
  tone = "light",
  link,
  linkNoCelular,
  className,
}: CardQueixaProps) {
  const dark = tone === "dark";
  return (
    <div
      data-card-queixa=""
      data-tone={tone}
      data-surface={dark ? "dark" : "light"}
      className={cx(
        "flex items-baseline gap-4 rounded-2xl border border-grafite/14 p-[22px] md:flex-col md:items-stretch md:justify-start md:gap-[18px] md:rounded-card-sm md:px-8 md:py-9",
        dark ? "bg-grafite text-off-white" : "bg-raised text-grafite",
        // Com link, o número e a frase ficam juntos e o link desce para o fim.
        link && "flex-wrap",
        className,
      )}
    >
      <span data-numero="" className="font-display text-[1.125rem] text-accent md:text-[1.375rem]">
        {numero}
      </span>
      <p className="m-0 flex-1 font-body text-[1.3125rem] leading-[1.35] font-medium md:flex-none md:text-[1.625rem] md:leading-[1.3]">
        {frase}
      </p>
      {link && (
        <Link
          href={link.href}
          {...externalLinkProps(link.href)}
          prefetch={isExternalHref(link.href) ? false : null}
          data-card-link=""
          className={cx(
            "group inline-flex min-h-11 basis-full items-center gap-2.5 font-ui text-ui tracking-[0.2em] text-accent uppercase focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-(--color-accent-text) md:mt-auto md:basis-auto",
            !linkNoCelular && "max-md:hidden",
          )}
        >
          {link.label}
          <span
            aria-hidden="true"
            data-arrow=""
            className="transition-transform duration-300 group-hover:translate-x-1.5"
          >
            →
          </span>
        </Link>
      )}
    </div>
  );
}
