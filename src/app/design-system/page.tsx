import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Audiograma } from "@/components/site/audiograma";
import { CardModelo, type CardModeloProps } from "@/components/site/card-modelo";
import { CardQueixa } from "@/components/site/card-queixa";
import { CardServico } from "@/components/site/card-servico";
import { FaixaQueixas } from "@/components/site/faixa-queixas";
import { Header } from "@/components/site/header";
import { SeloBeltone } from "@/components/site/selo-beltone";
import { SiteFooter } from "@/components/site/site-footer";
import { WhatsAppButton } from "@/components/site/whatsapp-button";
import { Assinatura } from "@/components/ui/assinatura";
import { Button } from "@/components/ui/button";
import { Eyebrow, FioDourado } from "@/components/ui/eyebrow";
import { Section } from "@/components/ui/section";
import { SITE } from "@/content/site";
import { isDesignSystemEnabled } from "@/lib/design-system";

export const metadata: Metadata = {
  title: "Design system · Plenitude Centro Auditivo",
  robots: { index: false, follow: false },
};

const PALETTE = [
  { name: "Ouro", token: "ouro", hex: "#D6A94C", className: "bg-ouro" },
  { name: "Grafite", token: "grafite", hex: "#1D1D1C", className: "bg-grafite" },
  { name: "Off-white", token: "off-white", hex: "#F3F3F2", className: "bg-off-white" },
  { name: "Ouro luz", token: "ouro-luz", hex: "#F2DC9B", className: "bg-ouro-luz" },
  { name: "Bronze", token: "bronze", hex: "#8C6A2E", className: "bg-bronze" },
  { name: "Grafite médio", token: "grafite-medio", hex: "#383837", className: "bg-grafite-medio" },
  { name: "Cinza névoa", token: "cinza-nevoa", hex: "#C6C6C4", className: "bg-cinza-nevoa" },
];

const TYPE_SCALE = [
  { label: "H1 · Cinzel", className: "font-display text-h1 uppercase", sample: "Ouvir bem" },
  { label: "H2 · Cinzel", className: "font-display text-h2 uppercase", sample: "Escuta precisa" },
  { label: "H3 · Cinzel", className: "font-display text-h3 uppercase", sample: "Avaliação" },
  {
    label: "Lead · Cormorant Garamond",
    className: "font-body text-lead",
    sample: "Um exame mostra como está a sua audição.",
  },
  {
    label: "Texto · Cormorant Garamond",
    className: "font-body text-body",
    sample: "A perda auditiva é gradual e silenciosa.",
  },
  {
    label: "Interface · Jost",
    className: "font-ui text-ui uppercase tracking-[0.2em]",
    sample: "Agendar avaliação",
  },
  {
    label: "Eyebrow · Jost",
    className: "font-ui text-eyebrow uppercase tracking-[0.3em]",
    sample: "Em destaque",
  },
];

/** Queixas da seção clara da Home ("Você se identifica?"), na ordem da captura. */
const QUEIXAS_CARTOES = [
  "Escuto, mas não entendo o que dizem.",
  "Parece que todo mundo fala baixo demais.",
  "Em casa reclamam do volume da TV.",
  "Tenho um zumbido que não passa.",
  "Em reuniões e ambientes grandes, eu me perco na conversa.",
  "Preciso olhar os lábios para entender.",
];

/** Serviços da seção escura da Home. */
const SERVICOS = [
  {
    numero: "02",
    titulo: "Aparelho auditivo",
    texto: "Seleção, adaptação e acompanhamento de aparelhos Beltone, a partir da sua avaliação.",
    href: "/aparelhos-auditivos",
  },
  {
    numero: "03",
    titulo: "Tampões sob medida",
    texto: "Proteção para o trabalho, para a música e para dormir, moldada para o seu ouvido.",
    href: "/servicos",
  },
];

/** Etapas da avaliação, como na Home. */
const ETAPAS = [
  {
    numero: "I",
    titulo: "Escuta",
    texto: "Começamos pela sua história e pelo que mudou na rotina.",
  },
  { numero: "II", titulo: "Exames", texto: "Audiometria e testes complementares, no tempo certo." },
  {
    numero: "III",
    titulo: "Resultado explicado",
    texto: "O audiograma traduzido para a sua rotina, sem jargão.",
  },
];

const MODELOS: CardModeloProps[] = [
  {
    slug: "beltone-envision",
    nome: "Beltone Envision",
    rotulo: "Lançamento",
    resumo: "Tecnologia inteligente para transformar o barulho do dia em clareza.",
  },
  {
    slug: "beltone-serene",
    nome: "Beltone Serene",
    rotulo: "Recarregável",
    resumo: "Discreto, recarregável e conectado ao celular.",
  },
  {
    slug: "beltone-imagine",
    nome: "Beltone Imagine",
    rotulo: "Conectado",
    resumo: "Som natural em conversas, música e chamadas.",
  },
];

export default function DesignSystemPage() {
  if (!isDesignSystemEnabled()) notFound();

  return (
    <>
      <Header />
      <main>
        {/* Herói: superfície escura, eyebrow com fio, título, texto e os dois botões. */}
        <Section surface="dark" aria-labelledby="ds-titulo">
          <div className="flex max-w-[46rem] flex-col gap-7">
            <Eyebrow fio>Design system · Campo Grande, MS</Eyebrow>
            <h1 id="ds-titulo" className="m-0 text-h1">
              Ouvir bem é voltar ao que importa
            </h1>
            <p className="m-0 max-w-[35rem] text-lead text-muted">
              Um exame mostra como está a sua audição. A sua história nos ajuda a entender o que
              você sente falta de ouvir.
            </p>
            <div className="mt-2 flex flex-wrap gap-3.5">
              {/* No celular a captura encurta o rótulo para caber numa linha. */}
              <Button href="/agendar" arrow="sm" className="w-full sm:w-auto">
                <span className="sm:hidden">Agende sua avaliação</span>
                <span className="hidden sm:inline">Agende sua avaliação auditiva</span>
              </Button>
              <Button
                href={`https://wa.me/${SITE.whatsapp}`}
                variant="outline"
                className="w-full sm:w-auto"
              >
                Conversar no WhatsApp
              </Button>
              <Button href="/a-clinica" variant="link">
                Conheça a clínica
              </Button>
            </div>
          </div>
        </Section>

        <FaixaQueixas />

        {/* Superfície clara: cartões claros e o audiograma. */}
        <Section surface="light" aria-labelledby="ds-claro">
          <div className="flex flex-col gap-14">
            <div className="reveal flex flex-wrap items-end justify-between gap-8">
              <div className="flex max-w-[45rem] flex-col gap-[18px]">
                <Eyebrow>Você se identifica?</Eyebrow>
                <h2 id="ds-claro" className="m-0 text-h2">
                  Pedir para repetir não é falta de atenção
                </h2>
              </div>
              {/* Link bronze sobre off-white, como "Ver todos os artigos" na Home. */}
              <Button href="/blog" variant="link">
                Ver todos os artigos
              </Button>
            </div>
            <div className="grid gap-3 md:grid-cols-2 md:gap-5 lg:grid-cols-4">
              {QUEIXAS_CARTOES.map((frase, i) => {
                const ultima = i === QUEIXAS_CARTOES.length - 1;
                return (
                  <CardQueixa
                    key={frase}
                    numero={String(i + 1).padStart(2, "0")}
                    frase={frase}
                    tone={ultima ? "dark" : "light"}
                    link={ultima ? { href: "/agendar", label: "Vamos entender juntos" } : undefined}
                    className="reveal"
                  />
                );
              })}
            </div>
            <div className="grid items-center gap-16 lg:grid-cols-2">
              <ol className="m-0 list-none p-0">
                {ETAPAS.map((etapa) => (
                  <li
                    key={etapa.numero}
                    className="reveal flex gap-6 border-t border-surface py-6 last:border-b"
                  >
                    <span className="min-w-10 font-display text-[1.375rem] text-accent">
                      {etapa.numero}
                    </span>
                    <div>
                      <p className="m-0 font-ui text-[0.875rem] font-medium tracking-[0.16em] uppercase">
                        {etapa.titulo}
                      </p>
                      <p className="mt-1.5 mb-0 text-body text-grafite-medio">{etapa.texto}</p>
                    </div>
                  </li>
                ))}
              </ol>
              <Audiograma className="reveal" />
            </div>
          </div>
        </Section>

        {/* Superfície escura: cartão escuro, cartão de destaque, modelos e selo. */}
        <Section surface="dark" aria-labelledby="ds-escuro">
          <div className="flex flex-col gap-14">
            <div className="reveal flex flex-wrap items-end justify-between gap-8">
              <div className="flex max-w-[47.5rem] flex-col gap-[18px]">
                <Eyebrow>Representante oficial Beltone</Eyebrow>
                <h2 id="ds-escuro" className="m-0 text-h2">
                  Tecnologia Beltone, escolhida e ajustada para a sua rotina
                </h2>
                <FioDourado size="longo" />
              </div>
              <div className="flex max-w-[26.25rem] flex-col gap-4">
                <SeloBeltone />
                <p className="m-0 text-body text-muted">
                  Do modelo quase invisível ao recarregável conectado ao celular. A indicação
                  depende da sua avaliação auditiva.
                </p>
              </div>
            </div>
            <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-4">
              <CardServico
                numero="01"
                titulo="Avaliação auditiva"
                textoCurto="Antes de tratar, entender."
                texto="Antes de tratar, entender. Audiometria e exames complementares com tempo para ouvir a sua história e explicar cada resultado."
                href="/servicos"
                destaque={{ convite: "Saiba como funciona" }}
                className="reveal md:col-span-2"
              />
              {SERVICOS.map((servico) => (
                <CardServico key={servico.numero} {...servico} className="reveal" />
              ))}
            </div>
            <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {MODELOS.map((modelo) => (
                <CardModelo key={modelo.slug} {...modelo} />
              ))}
            </div>
          </div>
        </Section>

        {/* Tokens. */}
        <Section surface="light" spacing="compact" aria-labelledby="paleta">
          <h2 id="paleta" className="m-0 text-h2">
            Paleta
          </h2>
          <ul className="mt-10 grid list-none grid-cols-2 gap-6 p-0 md:grid-cols-4">
            {PALETTE.map((color) => (
              <li key={color.token} data-token={color.token}>
                <div
                  className={`h-24 rounded-card-sm border border-surface ${color.className}`}
                  aria-hidden="true"
                />
                <p className="mt-3 mb-0 font-ui text-ui">{color.name}</p>
                <p className="m-0 font-ui text-ui text-grafite-medio">{color.hex}</p>
              </li>
            ))}
          </ul>
        </Section>

        <Section surface="dark" spacing="compact" aria-labelledby="tipografia">
          <h2 id="tipografia" className="m-0 text-h2">
            Tipografia
          </h2>
          <dl className="mt-10 grid gap-8">
            {TYPE_SCALE.map((item) => (
              <div key={item.label} className="grid gap-2">
                <dt className="font-ui text-eyebrow tracking-[0.3em] text-accent uppercase">
                  {item.label}
                </dt>
                <dd className={`m-0 ${item.className}`}>{item.sample}</dd>
              </div>
            ))}
          </dl>
          <Assinatura className="mt-12">Luciana Delmondes</Assinatura>
        </Section>
      </main>
      <SiteFooter />
      <WhatsAppButton phone={SITE.whatsapp} />
    </>
  );
}
