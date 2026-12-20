import Image from "next/image";
import Link from "next/link";
import { cx } from "@/lib/cx";

/** A logo oficial com só o fundo preto recortado (AD-038): 946 × 345, para superfícies escuras. */
export const LOGO_SRC = "/brand/logo-plenitude.png";
export const LOGO_ALT = "Plenitude Centro Auditivo";
const LOGO_LARGURA = 946;
const LOGO_ALTURA = 345;

/**
 * Alturas de AD-039 em px, não em rem: o botão A+ aumenta o texto, não a logo. A largura
 * segue a proporção do arquivo.
 */
const ALTURA = {
  cabecalho: "h-[44px] lg:h-[56px]",
  rodape: "h-[72px]",
} as const;

/**
 * Largura em que a logo aparece (altura × 946/345), para o `next/image` entregar uma cópia do
 * arquivo oficial nesse tamanho, em vez do PNG de 946 px (AD-049, E14).
 */
const LARGURA_NA_TELA = {
  cabecalho: "(min-width: 1024px) 154px, 121px",
  rodape: "198px",
} as const;

type LogoProps = {
  className?: string;
  /** Sem link nas landings (PG-11 AC3). */
  link?: boolean;
  /** `cabecalho`: 44 px abaixo de 1024 px e 56 px a partir dele (também nas landings); `rodape`: 72 px. */
  variant?: keyof typeof ALTURA;
};

/**
 * Logo oficial da Plenitude (AD-038, AD-039), no lugar do logotipo textual provisório de
 * AD-019, que continua só nos e-mails. Sem alteração além do recorte do fundo.
 */
export function Logo({ className, link = true, variant = "cabecalho" }: LogoProps) {
  const imagem = (
    <Image
      src={LOGO_SRC}
      alt={LOGO_ALT}
      width={LOGO_LARGURA}
      height={LOGO_ALTURA}
      sizes={LARGURA_NA_TELA[variant]}
      // Qualidade alta: a cópia reduzida mantém o desenho e as cores da logo oficial.
      quality={90}
      priority={variant === "cabecalho"}
      // Fonte pequena para o texto alternativo caber na caixa se a imagem não carregar.
      className={cx("w-auto max-w-none text-[11px] leading-tight", ALTURA[variant])}
      data-logo-variant={variant}
      // O next/image deixa o texto alternativo transparente até o onError dele rodar, o que
      // não acontece se a imagem falha antes da hidratação (achado F4 do Verifier): a cor
      // própria vence e o texto aparece.
      style={{ color: "var(--color-muted)" }}
    />
  );

  if (!link) {
    return (
      <span className={cx("inline-flex items-center", className)} data-logo="">
        {imagem}
      </span>
    );
  }
  return (
    <Link
      href="/"
      className={cx(
        "inline-flex min-h-11 min-w-11 items-center focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-(--color-accent-text)",
        className,
      )}
      // O nome do link vem inteiro daqui: montado a partir do conteúdo, o navegador põe um
      // espaço entre o texto alternativo e ", início". Começa pelo texto alternativo, que é o
      // que se vê (axe: label-content-name-mismatch).
      aria-label={`${LOGO_ALT}, início`}
      data-logo=""
    >
      {imagem}
    </Link>
  );
}
