import type { ReactNode } from "react";
import { ServicoChamada } from "@/components/servicos/servico-chamada";
import { ComSettings, enderecoLinha, HORARIOS_PENDENTES } from "@/components/site/com-settings";
import { MapaSobDemanda } from "@/components/site/mapa";
import { PhoneLink } from "@/components/site/phone-link";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { Button } from "@/components/ui/button";
import { Eyebrow, FioDourado } from "@/components/ui/eyebrow";
import { Section } from "@/components/ui/section";
import type { PublicSettings } from "@/content/site";
import { DEFAULT_WHATSAPP_MESSAGE, whatsappHref } from "@/content/whatsapp";
import { metadadosDaPagina } from "@/lib/seo/metadados";
import { AGENDAR_HREF } from "@/content/agendamento";

// Título e descrição da tabela do E13 (SE-01).
export const metadata = metadadosDaPagina({
  caminho: "/contato",
  titulo: "Contato | Plenitude Centro Auditivo",
  descricao:
    "Rua da Paz, 468, Jardim dos Estados, Campo Grande (MS). Telefones, WhatsApp e e-mail da Plenitude Centro Auditivo.",
});

const linkClass =
  "inline-flex min-h-11 items-center text-body underline decoration-(--color-accent-text)/50 underline-offset-4 transition-colors hover:text-accent";

function Canal({ rotulo, children, id }: { rotulo: string; children: ReactNode; id: string }) {
  return (
    <div className="flex flex-col gap-1 border-b border-surface py-5 first:pt-0" data-canal={id}>
      <dt className="font-ui text-eyebrow tracking-[0.3em] text-(--color-eyebrow) uppercase">
        {rotulo}
      </dt>
      <dd className="m-0 text-body">{children}</dd>
    </div>
  );
}

/** Todos os canais, lidos de `settings` (PG-10 AC1). */
function Canais({ s }: { s: PublicSettings }) {
  return (
    <dl className="m-0 flex flex-col" data-canais="">
      <Canal rotulo="Celular e WhatsApp" id="whatsapp">
        <span className="flex flex-wrap items-center gap-x-6">
          <PhoneLink phone={s.phone_mobile} line="mobile" className={linkClass} />
          <a
            href={whatsappHref(s.whatsapp, DEFAULT_WHATSAPP_MESSAGE)}
            target="_blank"
            rel="noopener noreferrer"
            className={linkClass}
          >
            Conversar no WhatsApp
          </a>
        </span>
      </Canal>
      <Canal rotulo="Telefone fixo" id="fixo">
        <PhoneLink phone={s.phone_landline} line="landline" className={linkClass} />
      </Canal>
      <Canal rotulo="E-mail" id="email">
        <a href={`mailto:${s.email}`} className={`${linkClass} break-all`}>
          {s.email}
        </a>
      </Canal>
      <Canal rotulo="Endereço" id="endereco">
        {enderecoLinha(s)} · CEP {s.address_zip}
      </Canal>
      <Canal rotulo="Horário de atendimento" id="horario">
        {s.opening_hours.length > 0 ? (
          <ul className="m-0 list-none p-0">
            {s.opening_hours.map(({ days, hours }) => (
              <li key={days}>
                {days}: {hours}
              </li>
            ))}
          </ul>
        ) : (
          HORARIOS_PENDENTES
        )}
      </Canal>
      <Canal rotulo="Instagram" id="instagram">
        <a
          href={`https://instagram.com/${s.instagram}`}
          target="_blank"
          rel="noopener noreferrer"
          className={linkClass}
        >
          @{s.instagram}
        </a>
      </Canal>
      <Canal rotulo="Estacionamento e acessibilidade" id="estacionamento">
        [Confirmar se há estacionamento e acessibilidade no local]
      </Canal>
    </dl>
  );
}

/** Contato (PG-10): canais, mapa sob demanda e o CTA da avaliação. */
export default function Contato() {
  return (
    <>
      <Section
        surface="dark"
        spacing="none"
        aria-labelledby="contato-titulo"
        className="pt-10 pb-section-sm md:pt-14"
      >
        <div className="flex max-w-[50rem] flex-col items-start gap-7">
          <Breadcrumb
            levels={[
              { label: "Início", href: "/" },
              { label: "Contato", href: "/contato" },
            ]}
          />
          <Eyebrow>Fale com a Plenitude</Eyebrow>
          <h1 id="contato-titulo" className="m-0 text-h1 max-sm:text-[2.5rem]">
            Contato
          </h1>
          <FioDourado size="longo" />
          <p className="m-0 text-lead text-muted">
            Atendemos em Campo Grande, no Jardim dos Estados, e por teleconsulta para todo o MS.
          </p>
          <Button href={AGENDAR_HREF} className="w-full sm:w-auto" data-contato-cta="">
            <span className="sm:hidden">Agende sua avaliação</span>
            <span className="hidden sm:inline">Agende sua avaliação auditiva</span>
          </Button>
        </div>
      </Section>

      <Section surface="light" aria-label="Canais e localização">
        <ComSettings>
          {(s) => (
            <div className="grid items-start gap-12 lg:grid-cols-2 lg:gap-16">
              <Canais s={s} />
              <MapaSobDemanda address={enderecoLinha(s)} />
            </div>
          )}
        </ComSettings>
      </Section>

      <ServicoChamada titulo="Escolha o melhor dia para a sua avaliação">
        <Button href={AGENDAR_HREF} className="w-full sm:w-auto">
          <span className="sm:hidden">Agende sua avaliação</span>
          <span className="hidden sm:inline">Agende sua avaliação auditiva</span>
        </Button>
      </ServicoChamada>
    </>
  );
}
