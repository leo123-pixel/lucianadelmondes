import Link from "next/link";
import type { PublicSettings } from "@/content/site";
import { phoneHref } from "@/content/site";
import { Logo } from "./logo";

/** Linha de identificação exigida pelo CFFa em toda página pública (DS-02, AC 7 a 9). */
export function identificationLine(settings: PublicSettings) {
  let responsible = `${settings.responsible_name}, ${settings.responsible_title}`;
  if (settings.show_crfa && settings.crfa) responsible += `, CRFa ${settings.crfa}`;
  if (settings.show_specialist_title) responsible += " · Especialista em Audiologia";
  return `${settings.clinic_name} · CNPJ ${settings.cnpj} · ${responsible}`;
}

const FOOTER_NAV = [
  { href: "/a-clinica", label: "A clínica" },
  { href: "/servicos", label: "Serviços" },
  { href: "/aparelhos-auditivos", label: "Aparelhos auditivos" },
  { href: "/blog", label: "Blog" },
  { href: "/duvidas", label: "Dúvidas" },
  { href: "/contato", label: "Contato" },
];

const linkClass =
  "inline-flex min-h-11 items-center text-cinza-nevoa transition-colors hover:text-ouro focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ouro";

function ColumnTitle({ children }: { children: string }) {
  return <p className="font-ui text-eyebrow tracking-[0.3em] text-ouro uppercase">{children}</p>;
}

export function Footer({ settings }: { settings: PublicSettings }) {
  const address = `${settings.address_street}, ${settings.address_number}, ${settings.address_district}, ${settings.address_city}/${settings.address_state}`;

  return (
    <footer
      data-surface="dark"
      className="border-t border-ouro/20 bg-(--color-surface-sunken) px-gutter pt-[88px] pb-9"
    >
      <div className="mx-auto flex max-w-site flex-col gap-14">
        <div className="grid grid-cols-[repeat(auto-fit,minmax(220px,1fr))] gap-12">
          <div className="flex flex-col gap-5" data-footer-brand="">
            <Logo />
            <p className="text-[1.1875rem] leading-[1.55] text-cinza-nevoa">
              Ouvir bem é voltar ao que importa.
            </p>
          </div>

          <nav aria-label="Rodapé" className="flex flex-col gap-1 font-ui text-nav uppercase">
            <ColumnTitle>Navegação</ColumnTitle>
            {FOOTER_NAV.map((item) => (
              <Link key={item.href} href={item.href} className={linkClass}>
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="flex flex-col gap-1 font-ui text-[0.9375rem] text-cinza-nevoa">
            <ColumnTitle>Atendimento</ColumnTitle>
            <a href={`https://wa.me/${settings.whatsapp}`} className={linkClass}>
              WhatsApp {settings.phone_mobile}
            </a>
            <a href={phoneHref(settings.phone_landline)} className={linkClass}>
              Fixo {settings.phone_landline}
            </a>
            <a href={`mailto:${settings.email}`} className={`${linkClass} break-all`}>
              {settings.email}
            </a>
            <address className="py-2.5 not-italic">{address}</address>
          </div>

          <div className="flex flex-col gap-8 font-ui text-[0.9375rem]">
            <div className="flex flex-col gap-1">
              <ColumnTitle>Redes</ColumnTitle>
              <a href={`https://instagram.com/${settings.instagram}`} className={linkClass}>
                Instagram @{settings.instagram}
              </a>
            </div>
            {/* Bloco próprio, longe da logo Plenitude (regra de marca e DS-02, AC 10). */}
            <div data-beltone-block="" className="flex flex-col gap-1">
              <ColumnTitle>Beltone</ColumnTitle>
              <p className="py-2.5 text-ouro">Representante oficial Beltone</p>
            </div>
          </div>
        </div>

        <div
          aria-hidden="true"
          className="h-px bg-linear-to-r from-transparent via-ouro to-transparent"
        />

        <div className="flex flex-wrap justify-between gap-4 font-ui text-[0.8125rem] tracking-[0.1em] text-cinza-nevoa">
          <p data-identificacao="">{identificationLine(settings)}</p>
          <p>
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
