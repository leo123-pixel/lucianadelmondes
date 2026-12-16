import type { Metadata } from "next";
import { connection } from "next/server";
import { Fluxo } from "@/components/booking/fluxo";
import { enderecoLinha } from "@/components/site/com-settings";
import { Button } from "@/components/ui/button";
import { DEFAULT_WHATSAPP_MESSAGE, whatsappHref } from "@/content/whatsapp";
import { AGENDA_UNAVAILABLE_MESSAGE } from "@/lib/booking/free-times";
import { listOnlineTypes, type OnlineType } from "@/lib/booking/repository";
import { UTM_KEYS } from "@/lib/leads/form";
import { getPublicSettings } from "@/lib/settings";
import { metadadosDaPagina } from "@/lib/seo/metadados";

export const instant = false;

export const metadata: Metadata = metadadosDaPagina({
  caminho: "/agendar",
  titulo: "Agendamento online | Plenitude Centro Auditivo",
  descricao:
    "Agende sua avaliação auditiva ou retorno na Plenitude Centro Auditivo, em Campo Grande (MS), e receba a confirmação por e-mail.",
});

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

const SEM_JAVASCRIPT = "Para agendar, ative o JavaScript ou fale com a clínica pelo WhatsApp.";

const primeiro = (valor: string | string[] | undefined) => (typeof valor === "string" ? valor : "");

function Intro() {
  return (
    <div className="flex flex-col items-start gap-7">
      <p className="m-0 font-ui text-eyebrow tracking-[0.34em] text-(--color-eyebrow) uppercase">
        Agendamento online
      </p>
      <h1 className="m-0 max-w-[24rem] text-[clamp(2.5rem,4.2vw,3.625rem)] leading-[1.08]">
        Escolha o melhor momento para você
      </h1>
      <p className="m-0 max-w-[24rem] text-body text-muted">
        Leva menos de dois minutos. Você recebe a confirmação por e-mail e pode reagendar ou
        cancelar pelo link, sem precisar ligar.
      </p>
    </div>
  );
}

/** `/agendar` (BK-03, BK-04), como `captures/agendar.png`: o texto e os passos à esquerda, o fluxo à direita. */
export default async function Agendar({ searchParams }: { searchParams: SearchParams }) {
  await connection();
  const [query, settings] = await Promise.all([searchParams, getPublicSettings()]);
  const whatsapp = whatsappHref(settings.whatsapp, DEFAULT_WHATSAPP_MESSAGE);

  let tipos: OnlineType[] | null = null;
  try {
    tipos = await listOnlineTypes();
  } catch (error) {
    console.error("agendar: tipos indisponíveis", error);
  }

  const utm: Record<string, string> = {};
  for (const key of UTM_KEYS) {
    const value = primeiro(query[key]).trim();
    if (value) utm[key] = value.slice(0, 200);
  }

  return (
    <div data-surface="dark" className="px-gutter pt-12 pb-section-sm md:pt-16">
      <div className="mx-auto w-full max-w-[69.75rem]">
        {/* Aparece só sem JavaScript, por `@media (scripting: none)`. */}
        <p className="m-0 mb-8 hidden font-ui text-[1.125rem] text-(--color-text) noscript:block">
          {SEM_JAVASCRIPT}{" "}
          <a href={whatsapp} className="text-accent underline underline-offset-4">
            Falar no WhatsApp
          </a>
        </p>
        {tipos ? (
          <Fluxo
            tipos={tipos}
            tipoInicial={primeiro(query.tipo) || null}
            modelo={primeiro(query.modelo).slice(0, 100)}
            utm={utm}
            endereco={enderecoLinha(settings)}
            whatsappHref={whatsapp}
            intro={<Intro />}
          />
        ) : (
          <div className="flex flex-col items-start gap-8">
            <Intro />
            <p role="alert" className="m-0 font-ui text-[1.125rem] text-(--color-text)">
              {AGENDA_UNAVAILABLE_MESSAGE}
            </p>
            <Button href={whatsapp} variant="outline" target="_blank" rel="noopener noreferrer">
              Falar no WhatsApp
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
