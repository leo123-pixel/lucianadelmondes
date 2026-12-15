import {
  Body,
  Container,
  Head,
  Heading,
  Hr,
  Html,
  Link,
  Preview,
  Section,
  Text,
} from "@react-email/components";
import type { CSSProperties, ReactNode } from "react";
import { phoneHref, type PublicSettings } from "@/content/site";

/** Cores do Manual. O ouro só aparece como filete, nunca como texto. */
export const CORES = {
  offWhite: "#f3f3f2",
  grafite: "#1d1d1c",
  grafiteMedio: "#383837",
  // SPEC_DEVIATION: títulos e links usam #80622d, e não o bronze #8c6a2e do design.
  // Reason: o bronze sobre o off-white #f3f3f2 dá 4,49:1, abaixo do AA (NT-01 AC 7); #80622d é o
  // bronze com 10% de grafite em oklab, o mesmo --color-accent-text do site em fundo claro (5,1:1).
  bronze: "#80622d",
  ouro: "#d6a94c",
} as const;

const SERIFADA_TITULO = "Cinzel, Georgia, 'Times New Roman', serif";
const SERIFADA_TEXTO = "'Cormorant Garamond', Georgia, 'Times New Roman', serif";

const texto: CSSProperties = {
  fontFamily: SERIFADA_TEXTO,
  fontSize: "18px",
  lineHeight: "1.6",
  color: CORES.grafite,
  margin: "0 0 16px",
};

/** Endereço da clínica numa linha, como no rodapé do site. */
export function formatAddress(settings: PublicSettings): string {
  return `${settings.address_street}, ${settings.address_number}, ${settings.address_district}, ${settings.address_city}/${settings.address_state}`;
}

/** Linha de identificação do rodapé (CLAUDE.md, CFFa). */
export function identificacao(settings: PublicSettings): string {
  return `${settings.clinic_name} · CNPJ ${settings.cnpj} · ${settings.responsible_name}, ${settings.responsible_title}`;
}

export function Titulo({ children }: { children: ReactNode }) {
  return (
    <Heading
      as="h1"
      style={{
        fontFamily: SERIFADA_TITULO,
        fontSize: "24px",
        lineHeight: "1.3",
        fontWeight: 400,
        letterSpacing: "0.04em",
        textTransform: "uppercase",
        color: CORES.bronze,
        margin: "0 0 24px",
      }}
    >
      {children}
    </Heading>
  );
}

export function Paragrafo({ children, style }: { children: ReactNode; style?: CSSProperties }) {
  return <Text style={{ ...texto, ...style }}>{children}</Text>;
}

export function LinkTexto({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link href={href} style={{ color: CORES.bronze, textDecorationLine: "underline" }}>
      {children}
    </Link>
  );
}

type MolduraProps = {
  settings: PublicSettings;
  /** Texto que o cliente de e-mail mostra ao lado do assunto. */
  preview: string;
  children: ReactNode;
};

/**
 * Moldura de todo e-mail (NT-01): logotipo textual (AD-019), conteúdo e rodapé com o
 * endereço, o WhatsApp, o fixo e a linha de identificação, tudo de `settings`.
 */
export function Moldura({ settings, preview, children }: MolduraProps) {
  const rodape: CSSProperties = { ...texto, margin: "0 0 8px" };

  return (
    <Html lang="pt-BR" dir="ltr">
      <Head />
      <Preview>{preview}</Preview>
      <Body style={{ backgroundColor: CORES.offWhite, color: CORES.grafite, margin: 0 }}>
        <Container style={{ maxWidth: "600px", padding: "32px 24px" }}>
          <Section data-logo="">
            <Text
              style={{
                fontFamily: SERIFADA_TITULO,
                fontSize: "28px",
                lineHeight: "1.2",
                fontWeight: 400,
                letterSpacing: "0.08em",
                textTransform: "uppercase",
                color: CORES.grafite,
                margin: 0,
              }}
            >
              PLENITUDE
            </Text>
            <Text
              style={{
                fontFamily: SERIFADA_TITULO,
                fontSize: "12px",
                lineHeight: "1.4",
                fontWeight: 400,
                letterSpacing: "0.42em",
                textTransform: "uppercase",
                color: CORES.grafiteMedio,
                margin: "6px 0 0",
              }}
            >
              CENTRO AUDITIVO
            </Text>
          </Section>
          <Hr style={{ borderColor: CORES.ouro, borderTopWidth: "1px", margin: "24px 0 32px" }} />
          <Section>{children}</Section>
          <Hr style={{ borderColor: CORES.ouro, borderTopWidth: "1px", margin: "32px 0 24px" }} />
          <Section data-rodape="">
            <Text style={rodape}>{formatAddress(settings)}</Text>
            <Text style={rodape}>
              {"WhatsApp "}
              <LinkTexto href={`https://wa.me/${settings.whatsapp}`}>
                {settings.phone_mobile}
              </LinkTexto>
              {" · Telefone "}
              <LinkTexto href={phoneHref(settings.phone_landline)}>
                {settings.phone_landline}
              </LinkTexto>
            </Text>
            <Text style={rodape}>{identificacao(settings)}</Text>
          </Section>
        </Container>
      </Body>
    </Html>
  );
}
