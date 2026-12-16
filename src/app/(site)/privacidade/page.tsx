import type { ReactNode } from "react";
import { ComSettings, enderecoLinha } from "@/components/site/com-settings";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { Button } from "@/components/ui/button";
import { Eyebrow } from "@/components/ui/eyebrow";
import { Section } from "@/components/ui/section";
import { PRIVACIDADE_ATUALIZADA_EM as ATUALIZADA_EM } from "@/content/privacidade";
import { metadadosDaPagina } from "@/lib/seo/metadados";

// Título e descrição da tabela do E13 (SE-01).
export const metadata = metadadosDaPagina({
  caminho: "/privacidade",
  titulo: "Política de privacidade | Plenitude Centro Auditivo",
  descricao: "Como a Plenitude Centro Auditivo trata os seus dados pessoais e os cookies do site.",
});

function Bloco({ id, titulo, children }: { id: string; titulo: string; children: ReactNode }) {
  return (
    <section aria-labelledby={id} className="flex flex-col gap-4" data-privacidade={id}>
      <h2 id={id} className="m-0 text-[1.625rem] leading-[1.2] text-accent md:text-[2rem]">
        {titulo}
      </h2>
      <div className="flex flex-col gap-4 text-body [&_li]:mt-2 [&_p]:m-0 [&_ul]:m-0 [&_ul]:pl-6">
        {children}
      </div>
    </section>
  );
}

/**
 * Política de privacidade (PG-12). Rascunho para revisão jurídica (Q25): o que ainda
 * depende da clínica fica entre colchetes e o E14 barra o lançamento enquanto houver.
 */
export default function Privacidade() {
  return (
    <>
      <Section
        surface="dark"
        spacing="none"
        aria-labelledby="privacidade-titulo"
        className="pt-10 pb-section-sm md:pt-14"
      >
        <div className="flex max-w-[50rem] flex-col items-start gap-7">
          <Breadcrumb
            levels={[
              { label: "Início", href: "/" },
              { label: "Política de privacidade", href: "/privacidade" },
            ]}
          />
          <Eyebrow>LGPD</Eyebrow>
          <h1 id="privacidade-titulo" className="m-0 text-h1 max-sm:text-[2.25rem]">
            Política de privacidade
          </h1>
          <p className="m-0 text-lead text-muted">
            Como a Plenitude Centro Auditivo trata os dados que você informa neste site.
          </p>
          <p className="m-0 font-ui text-ui tracking-[0.12em] text-muted" data-atualizacao="">
            Última atualização: <time dateTime={ATUALIZADA_EM.iso}>{ATUALIZADA_EM.texto}</time>
          </p>
          <p className="m-0 text-body-sm text-muted">[Texto em revisão jurídica]</p>
        </div>
      </Section>

      <Section surface="light" aria-label="Texto da política">
        <ComSettings>
          {(s) => (
            <div className="mx-auto flex max-w-[50rem] flex-col gap-14">
              <Bloco id="controlador" titulo="Quem cuida dos seus dados">
                <p>
                  O controlador dos dados é a {s.clinic_name}, CNPJ {s.cnpj}, {enderecoLinha(s)},
                  CEP {s.address_zip}. Responsável: {s.responsible_name}, {s.responsible_title}.
                  Contato para assuntos de privacidade:{" "}
                  <a
                    href={`mailto:${s.email}`}
                    className="inline-flex min-h-11 items-center break-all text-accent underline"
                  >
                    {s.email}
                  </a>
                  .
                </p>
              </Bloco>

              <Bloco id="dados" titulo="Que dados coletamos">
                <p>Só pedimos o necessário para atender você:</p>
                <ul>
                  <li>
                    <strong>No agendamento online:</strong> nome, WhatsApp e e-mail, o tipo de
                    atendimento, a modalidade (presencial ou teleconsulta), o dia e o horário
                    escolhidos e, se você indicar, o modelo de aparelho que despertou interesse.
                  </li>
                  <li>
                    <strong>No formulário de interesse em aparelho:</strong> nome, WhatsApp, o
                    modelo de interesse e a página de onde o pedido saiu.
                  </li>
                  <li>
                    <strong>Na navegação:</strong> a origem da visita (parâmetros UTM de anúncios)
                    e, só se você aceitar os cookies, dados de uso do site.
                  </li>
                </ul>
              </Bloco>

              <Bloco id="saude" titulo="Dados de saúde">
                <p>
                  Este site não coleta dados de saúde. Resultados de exames, queixas e informações
                  clínicas são tratados apenas no atendimento com a fonoaudióloga, fora do site.
                </p>
              </Bloco>

              <Bloco id="finalidades" titulo="Para que usamos e com qual base legal">
                <ul>
                  <li>
                    <strong>Agendamento:</strong> marcar, confirmar, lembrar, reagendar ou cancelar
                    o atendimento que você pediu. Base legal: procedimentos preliminares a pedido do
                    titular (LGPD, art. 7º, V), com o seu aceite no formulário.
                  </li>
                  <li>
                    <strong>Interesse em aparelho:</strong> entrar em contato pelo WhatsApp para
                    falar do modelo que você indicou. Base legal: consentimento (art. 7º, I).
                  </li>
                  <li>
                    <strong>Estatísticas e anúncios:</strong> entender quais páginas ajudam e medir
                    os anúncios. Base legal: consentimento, dado no aviso de cookies (art. 7º, I).
                  </li>
                </ul>
              </Bloco>

              <Bloco id="operadores" titulo="Com quem compartilhamos">
                <p>
                  Não vendemos dados. Eles são tratados por empresas que prestam serviço à clínica,
                  só para as finalidades acima:
                </p>
                <ul>
                  <li>Supabase: banco de dados e acesso restrito da equipe da clínica.</li>
                  <li>Vercel: hospedagem do site.</li>
                  <li>Resend: envio dos e-mails de confirmação, lembrete e reagendamento.</li>
                  <li>
                    Google: agenda da clínica; o mapa, só quando você clica em carregar mapa; e, com
                    o seu aceite, Google Analytics e Google Ads.
                  </li>
                  <li>Meta: Meta Pixel, só com o seu aceite.</li>
                </ul>
              </Bloco>

              <Bloco id="retencao" titulo="Por quanto tempo guardamos">
                <p>
                  Os dados de agendamento e de interesse ficam guardados por [prazo de retenção a
                  definir com a clínica] e depois são excluídos ou anonimizados. Você pode pedir a
                  exclusão antes disso, como explicado abaixo.
                </p>
              </Bloco>

              <Bloco id="cookies" titulo="Cookies">
                <ul>
                  <li>
                    <strong>Necessários:</strong> lembram a sua escolha sobre cookies e o tamanho de
                    letra que você preferir. Não dependem de aceite.
                  </li>
                  <li>
                    <strong>Estatística:</strong> Google Analytics, para contar visitas e páginas
                    vistas. Só depois do seu aceite.
                  </li>
                  <li>
                    <strong>Marketing:</strong> Meta Pixel e Google Ads, para medir os anúncios. Só
                    depois do seu aceite.
                  </li>
                </ul>
              </Bloco>

              <Bloco id="direitos" titulo="Seus direitos">
                <p>
                  Você pode pedir acesso aos seus dados, a correção de dados errados ou
                  desatualizados e a exclusão dos seus dados, além de revogar o consentimento a
                  qualquer momento. Basta escrever para{" "}
                  <a
                    href={`mailto:${s.email}`}
                    className="inline-flex min-h-11 items-center break-all text-accent underline"
                  >
                    {s.email}
                  </a>
                  . Respondemos em até [prazo de resposta a definir].
                </p>
              </Bloco>
            </div>
          )}
        </ComSettings>
      </Section>

      <Section surface="dark" spacing="compact" aria-label="Agendar">
        <div className="flex flex-col items-center gap-6 text-center">
          <p className="m-0 text-lead text-muted">Ficou alguma dúvida? Fale com a gente.</p>
          <Button href="/agendar" className="w-full sm:w-auto">
            <span className="sm:hidden">Agende sua avaliação</span>
            <span className="hidden sm:inline">Agende sua avaliação auditiva</span>
          </Button>
        </div>
      </Section>
    </>
  );
}
