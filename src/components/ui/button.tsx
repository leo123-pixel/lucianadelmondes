import Link from "next/link";
import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode } from "react";
import { cx } from "@/lib/cx";

export type ButtonVariant = "primary" | "outline" | "link";

type CommonProps = {
  variant?: ButtonVariant;
  children: ReactNode;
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

function Content({ variant, children }: { variant: ButtonVariant; children: ReactNode }) {
  return (
    <>
      {children}
      {variant === "link" ? (
        <span
          aria-hidden="true"
          className="text-[22px] leading-none transition-transform duration-300 group-hover:translate-x-1.5"
        >
          →
        </span>
      ) : null}
    </>
  );
}

/** Botão da marca. Com `href` vira link; sem, `<button type="button">`. */
export function Button(props: ButtonProps) {
  const { variant = "primary", children, className } = props;
  const classes = cx(base, variants[variant], className);

  if (props.href !== undefined) {
    const { variant: _v, children: _c, className: _cn, href, ...rest } = props;
    return (
      <Link href={href} className={classes} data-variant={variant} {...rest}>
        <Content variant={variant}>{children}</Content>
      </Link>
    );
  }

  const { variant: _v, children: _c, className: _cn, href: _h, type = "button", ...rest } = props;
  return (
    <button type={type} className={classes} data-variant={variant} {...rest}>
      <Content variant={variant}>{children}</Content>
    </button>
  );
}
