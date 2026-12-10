import Link from "next/link";
import type { PublicSettings } from "@/content/site";
import { Logo } from "./logo";
import { PhoneLink } from "./phone-link";

/** Linha de identificação exigida pelo CFFa em toda página pública (DS-02, AC 7 a 9). */
export function identificationLine(settings: PublicSettings) {
  let responsible = `${settings.responsible_name}, ${settings.responsible_title}`;
  if (settings.show_crfa && settings.crfa) responsible += `, CRFa ${settings.crfa}`;
  if (settings.show_specialist_title) responsible += " · Especialista em Audiologia";
  return `${settings.clinic_name} · CNPJ ${settings.cnpj} · ${responsible}`;
}

/** Navegação do rodapé na ordem da captura (só a partir de 768 px). */
const FOOTER_NAV = [
  { href: "/a-clinica", label: "A clínica" },
  { href: "/servicos", label: "Serviços" },
  { href: "/blog", label: "Blog" },
  { href: "/duvidas", label: "Dúvidas" },
];

/** Atendimento remoto (Q12, respondida em 2026-12-09). */
export const TELECONSULTA = "Teleconsulta para todo o MS";

/** Aparência do link sem o `display`, para quem precisa esconder o link no celular. */
const linkLook =
  "min-h-11 items-center text-cinza-nevoa transition-colors hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-(--color-accent-text)";
const linkClass = `inline-flex ${linkLook}`;

/** Título de coluna; no celular o rodapé é uma lista curta, sem títulos. */
function ColumnTitle({ children }: { children: string }) {
  return (
    <p className="hidden font-ui text-eyebrow tracking-[0.3em] text-accent uppercase md:block">
      {children}
    </p>
  );
}

/**
 * Rodapé de toda página pública. Desktop: marca, Navegação, Atendimento e Redes, como a
 * captura. Abaixo de 768 px: logo, WhatsApp, e-mail, Instagram, a linha Beltone e uma
 * linha legal só.
 */
export function Footer({ settings }: { settings: PublicSettings }) {
  const address = `${settings.address_street}, ${settings.address_number}, ${settings.address_district}, ${settings.address_city}/${settings.address_state}`;

  return (
    <footer
      data-surface="dark"
      className="border-t border-ouro/20 bg-(--color-surface-sunken) px-gutter pt-12 pb-24 md:pt-[88px] md:pb-9"
    >
      <div className="mx-auto flex max-w-site flex-col gap-6 md:gap-14">
        <div className="grid gap-2.5 md:grid-cols-[repeat(auto-fit,minmax(220px,1fr))] md:gap-12">
          <div className="flex flex-col gap-5 pb-3.5 md:pb-0" data-footer-brand="">
            <Logo />
            <p className="hidden text-[1.1875rem] leading-[1.55] text-cinza-nevoa md:block">
              Ouvir bem é voltar ao que importa.
            </p>
          </div>

          <nav
            aria-label="Rodapé"
            className="hidden flex-col gap-1 font-ui text-nav uppercase md:flex"
            data-footer-nav=""
          >
            <ColumnTitle>Navegação</ColumnTitle>
            {FOOTER_NAV.map((item) => (
              <Link key={item.href} href={item.href} className={linkClass}>
                {item.label}
              </Link>
            ))}
          </nav>

          <div
            className="flex flex-col font-ui text-[0.9375rem] text-cinza-nevoa md:gap-1"
            data-footer-atendimento=""
          >
            <ColumnTitle>Atendimento</ColumnTitle>
            {/* O canal abre o WhatsApp; o número liga (PG-13 AC1, achado F2 do E2). */}
            <p className="flex flex-wrap items-center gap-x-1.5" data-footer-whatsapp="">
              <a href={`https://wa.me/${settings.whatsapp}`} className={linkClass}>
                WhatsApp
              </a>{" "}
              <PhoneLink phone={settings.phone_mobile} line="mobile" className={linkClass} />
            </p>
            <a href={`mailto:${settings.email}`} className={`${linkClass} break-all`}>
              {settings.email}
            </a>
            <address className="hidden py-2.5 not-italic md:block">{address}</address>
            <p className="hidden py-2.5 md:block" data-teleconsulta="">
              {TELECONSULTA}
            </p>
          </div>

          <div className="flex flex-col font-ui text-[0.9375rem] md:gap-1" data-footer-redes="">
            <ColumnTitle>Redes</ColumnTitle>
            <a href={`https://instagram.com/${settings.instagram}`} className={linkClass}>
              <span className="hidden md:inline">Instagram&nbsp;</span>@{settings.instagram}
            </a>
            {/* PhoneLink registra phone_click com a linha (PG-13 AC2). */}
            <PhoneLink
              phone={settings.phone_landline}
              line="landline"
              className={`hidden md:inline-flex ${linkLook}`}
            >
              Fixo {settings.phone_landline}
            </PhoneLink>
            {/* Elemento próprio, longe da logo Plenitude (regra de marca e DS-02, AC 10). */}
            <p data-beltone-block="" className="py-2.5 text-accent">
              Representante oficial Beltone
            </p>
          </div>
        </div>

        <div
          aria-hidden="true"
          className="h-px bg-linear-to-r from-transparent via-ouro to-transparent"
        />

        <div className="flex flex-wrap justify-between gap-4 font-ui text-[0.75rem] tracking-[0.08em] text-cinza-nevoa md:text-[0.8125rem] md:tracking-[0.1em]">
          <p data-legal="">
            <span data-identificacao="">{identificationLine(settings)}</span>
            {/* No celular, uma linha só, sem "©", como a captura. */}
            <span className="md:hidden">
              {" · "}
              <Link href="/privacidade" className={linkClass}>
                Política de privacidade
              </Link>
            </span>
          </p>
          <p className="hidden md:block">
            <Link href="/privacidade" className={linkClass}>
              Política de privacidade
            </Link>{" "}
            · © 2026
          </p>
        </div>
      </div>
    </footer>
  );
}
