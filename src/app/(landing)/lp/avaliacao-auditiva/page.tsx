import { connection } from "next/server";
import { Suspense } from "react";
import { CartaoLanding } from "@/components/booking/cartao-landing";
import type { CargaHorarios } from "@/components/booking/horario-step";
import { LandingDepoimento } from "@/components/landing/depoimento";
import { enderecoLinha } from "@/components/site/com-settings";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { DEFAULT_WHATSAPP_MESSAGE, whatsappHref } from "@/content/whatsapp";
import { TIPO_LANDING } from "@/lib/booking/fields";
import { getFreeTimes } from "@/lib/booking/free-times";
import { serviceAgendaReader } from "@/lib/booking/repository";
import { UTM_KEYS } from "@/lib/leads/form";
import { getPublicSettings } from "@/lib/settings";
import { metadadosDaPagina } from "@/lib/seo/metadados";

// Título e descrição da tabela do E13 (SE-01).
export const metadata = metadadosDaPagina({
  caminho: "/lp/avaliacao-auditiva",
  indexar: false,
  titulo: "Agende sua avaliação auditiva | Plenitude Centro Auditivo",
  descricao: "Avaliação auditiva com a fonoaudióloga Luciana Delmondes, em Campo Grande (MS).",
});

export const instant = false;

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

/** Duração da avaliação quando o tipo não pôde ser lido (a da captura). */
const DURACAO_PADRAO = 40;

const MOTIVOS = [
  "24 anos de experiência em audiologia",
  "Representante oficial Beltone",
  "Resultado explicado sem jargão",
  "Reagende sozinho, pelo link do e-mail",
];

const ETAPAS = [
  { numero: "I", titulo: "Conversa", texto: "Sua história orienta o cuidado." },
  { numero: "II", titulo: "Exames", texto: "Audiometria e complementares, em cabine." },
  { numero: "III", titulo: "Resultado", texto: "Explicado na hora, em palavras simples." },
  { numero: "IV", titulo: "Próximos passos", texto: "Decididos juntos, sem pressa." },
];

/** Largura da captura landing-avaliacao: 1240 px de conteúdo. */
const conteudo = "mx-auto w-full max-w-[77.5rem]";

/**
 * Landing da avaliação (PG-11), para o tráfego pago. Só leva ao agendamento, ao telefone
 * e à política de privacidade. O cartão agenda a avaliação ali mesmo (BK-05), com os
 * horários lidos no servidor e origem `landing-avaliacao`.
 */
export default async function LandingAvaliacao({ searchParams }: { searchParams: SearchParams }) {
  await connection();
  const [query, settings] = await Promise.all([searchParams, getPublicSettings()]);
  const whatsapp = whatsappHref(settings.whatsapp, DEFAULT_WHATSAPP_MESSAGE);

  let carga: CargaHorarios;
  let tipoNome = "Avaliação auditiva";
  let duracao = DURACAO_PADRAO;
  try {
    const livres = await getFreeTimes(TIPO_LANDING, { reader: serviceAgendaReader() });
    carga = { status: "pronto", days: livres.days };
    if (livres.type) {
      tipoNome = livres.type.name;
      duracao = livres.type.durationMinutes;
    }
  } catch (error) {
    console.error("landing: agenda indisponível", error);
    carga = { status: "erro" };
  }

  const utm: Record<string, string> = {};
  for (const key of UTM_KEYS) {
    const value = query[key];
    if (typeof value === "string" && value.trim()) utm[key] = value.trim().slice(0, 200);
  }

  return (
    <>
      <section
        data-surface="dark"
        aria-labelledby="lp-titulo"
        className="relative overflow-hidden px-gutter pt-12 pb-section-sm md:pt-20 md:pb-[8.5rem]"
      >
        {/* Arco ouro da captura, atrás do cartão: decorativo. */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-[17rem] right-[-17rem] hidden aspect-square w-[30rem] rounded-full border border-ouro/80 lg:block"
        />
        <div
          className={`${conteudo} relative grid items-center gap-12 lg:grid-cols-[minmax(0,1fr)_36.75rem] lg:gap-24`}
        >
          <div className="flex flex-col items-start gap-7">
            <p className="m-0 font-ui text-eyebrow tracking-[0.34em] text-(--color-eyebrow) uppercase">
              Plenitude Centro Auditivo · Campo Grande, MS
            </p>
            <h1 id="lp-titulo" className="m-0 text-h1 max-sm:text-[2.5rem] lg:text-[4.375rem]">
              Escuta, mas <span className="block text-accent">não entende?</span>
            </h1>
            <p className="m-0 max-w-[33rem] text-lead text-muted">
              Pedir para repetir não é falta de atenção. Costuma ser audição. Em cerca de 40
              minutos, você sai sabendo o que está acontecendo.
            </p>
            <ul className="m-0 flex list-none flex-col gap-3 p-0" data-motivos="">
              {MOTIVOS.map((motivo) => (
                <li key={motivo} className="flex items-start gap-4 text-body">
                  <span aria-hidden="true" className="mt-[0.8em] h-px w-6 shrink-0 bg-ouro" />
                  {/* "e-mail" não quebra no hífen. */}
                  <span>
                    {motivo.split("e-mail").flatMap((parte, i) =>
                      i === 0
                        ? [parte]
                        : [
                            <span key={i} className="whitespace-nowrap">
                              e-mail
                            </span>,
                            parte,
                          ],
                    )}
                  </span>
                </li>
              ))}
            </ul>
          </div>
          <CartaoLanding
            carga={carga}
            tipoNome={tipoNome}
            duracao={duracao}
            endereco={enderecoLinha(settings)}
            whatsappHref={whatsapp}
            utm={utm}
          />
        </div>
      </section>

      <section
        data-surface="light"
        aria-label="Como é a avaliação"
        className="px-gutter py-section-sm md:py-[6.25rem]"
      >
        <ol
          className={`${conteudo} m-0 grid list-none grid-cols-1 gap-4 p-0 sm:grid-cols-2 lg:grid-cols-4 lg:gap-5`}
          data-etapas=""
        >
          {ETAPAS.map(({ numero, titulo, texto }, i) => (
            <Card
              key={numero}
              as="li"
              tone={i === ETAPAS.length - 1 ? "dark" : "light"}
              flush
              className="gap-2 p-8"
            >
              <span aria-hidden="true" className="font-display text-[1.25rem] text-accent">
                {numero}
              </span>
              <h2 className="m-0 mt-2 text-[1.5rem] leading-[1.2]">{titulo}</h2>
              <p className="m-0 text-body-sm text-muted">{texto}</p>
            </Card>
          ))}
        </ol>
      </section>

      <section
        data-surface="dark"
        aria-label="Agendar"
        className="px-gutter py-section-sm md:py-[7.5rem]"
      >
        <div className={`${conteudo} flex flex-col items-center gap-12`}>
          <Suspense fallback={null}>
            <LandingDepoimento />
          </Suspense>
          <Button
            href="/agendar?tipo=avaliacao-auditiva"
            className="w-full sm:w-auto"
            data-lp-final=""
          >
            Agendar minha avaliação
          </Button>
        </div>
      </section>
    </>
  );
}
