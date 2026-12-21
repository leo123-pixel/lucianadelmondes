import Link from "next/link";
import { isExternalHref } from "@/content/agendamento";
import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode } from "react";
import { cx } from "@/lib/cx";

export type ButtonVariant = "primary" | "outline" | "link";

type CommonProps = {
  variant?: ButtonVariant;
  children: ReactNode;
  /**
   * Seta depois do rótulo em primary e outline, como no herói da Home. O link sempre tem.
   * `"sm"`: só a partir de 640 px, porque a captura do celular desenha o botão sem seta.
   */
  arrow?: boolean | "sm";
  className?: string;
};

type LinkProps = CommonProps & { href: string } & Omit<
    AnchorHTMLAttributes<HTMLAnchorElement>,
    "href" | "children" | "className"
  >;

type NativeButtonProps = CommonProps & { href?: undefined } & Omit<
    ButtonHTMLAttributes<HTMLButtonElement>,
    "children" | "className"
  >;

export type ButtonProps = LinkProps | NativeButtonProps;

const base =
  "group inline-flex min-h-11 items-center justify-center gap-3 font-ui text-ui font-medium uppercase transition duration-300 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-(--color-accent-text)";

const variants: Record<ButtonVariant, string> = {
  primary:
    "min-h-[54px] rounded-pill bg-ouro px-[30px] text-grafite hover:-translate-y-0.5 hover:bg-ouro-luz hover:shadow-[0_14px_34px_-14px_rgb(214_169_76/0.7)]",
  outline:
    "min-h-[54px] rounded-pill border border-(--color-accent-text)/55 px-[30px] text-(--color-text) hover:border-(--color-accent-text) hover:text-accent",
  link: "text-accent hover:opacity-80",
};

function Content({
  variant,
  arrow,
  children,
}: {
  variant: ButtonVariant;
  arrow?: boolean | "sm";
  children: ReactNode;
}) {
  return (
    <>
      {children}
      {variant === "link" ? (
        <span
          aria-hidden="true"
          data-arrow=""
          className="text-[22px] leading-none transition-transform duration-300 group-hover:translate-x-1.5"
        >
          →
        </span>
      ) : arrow ? (
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.6"
          aria-hidden="true"
          data-arrow=""
          className={cx(
            "shrink-0 transition-transform duration-300 group-hover:translate-x-1",
            arrow === "sm" && "max-sm:hidden",
          )}
        >
          <path d="M5 12h14M13 6l6 6-6 6" />
        </svg>
      ) : null}
    </>
  );
}

/** Botão da marca. Com `href` vira link; sem, `<button type="button">`. */
export function Button(props: ButtonProps) {
  const { variant = "primary", children, className, arrow } = props;
  const classes = cx(base, variants[variant], className);

  if (props.href !== undefined) {
    const { variant: _v, children: _c, className: _cn, arrow: _a, href, ...rest } = props;
    // Fora do site (o WhatsApp): nova aba, sem levar a página junto.
    if (isExternalHref(href)) {
      return (
        <a
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          className={classes}
          data-variant={variant}
          {...rest}
        >
          <Content variant={variant} arrow={arrow}>
            {children}
          </Content>
        </a>
      );
    }
    return (
      <Link href={href} className={classes} data-variant={variant} {...rest}>
        <Content variant={variant} arrow={arrow}>
          {children}
        </Content>
      </Link>
    );
  }

  const {
    variant: _v,
    children: _c,
    className: _cn,
    arrow: _a,
    href: _h,
    type = "button",
    ...rest
  } = props;
  return (
    <button type={type} className={classes} data-variant={variant} {...rest}>
      <Content variant={variant} arrow={arrow}>
        {children}
      </Content>
    </button>
  );
}
