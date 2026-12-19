import Link from "next/link";
import type { ReactNode } from "react";
import { ComSettings } from "@/components/site/com-settings";
import { identificationLine } from "@/components/site/footer";
import { Logo } from "@/components/site/logo";
import { PhoneLink } from "@/components/site/phone-link";
import { PreferenciasCookies } from "@/components/site/preferencias-cookies";
import { FloatingWhatsApp } from "@/components/site/site-shell";

type LandingShellProps = {
  children: ReactNode;
  /** Texto antes do número no topo, como "Prefere conversar?"; sem ele, só o número. */
  phoneLabel?: string;
};

/**
 * Moldura das landings e da agenda (PG-01 AC2, BK-03): só a logo e o telefone no topo,
 * sem menu, o rodapé mínimo com a linha de identificação e a política de privacidade, e
 * o WhatsApp flutuante (Q24, AD-024).
 */
export function LandingShell({ children, phoneLabel }: LandingShellProps) {
  return (
    <>
      <header data-surface="dark" className="border-b border-surface px-gutter">
        <div className="mx-auto flex min-h-[5.375rem] max-w-[77.5rem] items-center justify-between gap-6">
          <Logo link={false} />
          <ComSettings>
            {(s) => (
              <PhoneLink
                phone={s.phone_mobile}
                line="mobile"
                className="inline-flex min-h-11 items-center font-ui text-nav tracking-[0.12em] text-muted transition-colors hover:text-accent"
              >
                {phoneLabel ? `${phoneLabel} ${s.phone_mobile}` : s.phone_mobile}
              </PhoneLink>
            )}
          </ComSettings>
        </div>
      </header>
      <main id="conteudo">{children}</main>
      <footer data-surface="dark" className="border-t border-surface px-gutter pt-8 pb-28">
        <p className="m-0 mx-auto max-w-[77.5rem] text-center font-ui text-[0.8125rem] leading-relaxed tracking-[0.06em] text-muted">
          <ComSettings>
            {(s) => <span data-identificacao="">{identificationLine(s)}</span>}
          </ComSettings>
          {" · "}
          <Link
            href="/privacidade"
            className="inline-flex min-h-11 items-center underline-offset-4 hover:text-accent hover:underline"
          >
            Política de privacidade
          </Link>
          {" · "}
          <PreferenciasCookies className="inline-flex min-h-11 items-center underline-offset-4 hover:text-accent hover:underline" />
        </p>
      </footer>
      <FloatingWhatsApp />
    </>
  );
}
