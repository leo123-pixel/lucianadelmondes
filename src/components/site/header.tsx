import { Button } from "@/components/ui/button";
import { FontSizeToggle } from "./font-size-toggle";
import { HeaderNav } from "./header-nav";
import { Logo } from "./logo";
import { MobileMenu, type NavItem } from "./mobile-menu";
import { BOOKING_CTA, MAIN_NAV } from "./nav";

type HeaderProps = {
  nav?: NavItem[];
  cta?: NavItem;
};

/**
 * Header fixo no topo: logo, menu na ordem da captura, "A+" (AD-018) e o CTA de
 * agendamento. Abaixo de 1024 px o menu vira MobileMenu.
 */
export function Header({ nav = MAIN_NAV, cta = BOOKING_CTA }: HeaderProps) {
  return (
    <header
      data-cabecalho-site=""
      data-surface="dark"
      className="sticky top-0 z-40 border-b border-ouro/18 bg-grafite/90 backdrop-blur-md"
    >
      <div className="mx-auto flex max-w-site items-center justify-between gap-6 px-gutter py-3.5">
        <Logo />
        <HeaderNav items={nav} />
        <div className="flex items-center gap-3">
          <FontSizeToggle />
          {/* O contêiner esconde o CTA no mobile: `hidden` no próprio Button disputaria
              com o `inline-flex` da base. */}
          <div className="hidden lg:block">
            <Button href={cta.href} className="min-h-[46px]! px-[22px]!">
              {cta.label}
            </Button>
          </div>
          <MobileMenu items={nav} cta={cta} className="lg:hidden" />
        </div>
      </div>
    </header>
  );
}
