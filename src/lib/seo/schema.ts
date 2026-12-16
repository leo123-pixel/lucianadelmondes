import type { FaqItem } from "@/content/faq";
import { SITE, type PublicSettings } from "@/content/site";

const semBarra = (base: string) => base.replace(/\/+$/, "");

/** Identificadores dos nós, para a clínica e a fundadora se apontarem. */
export const idDaClinica = (base: string) => `${semBarra(base)}/#clinica`;
export const idDaFundadora = (base: string) => `${semBarra(base)}/a-clinica#fundadora`;

/**
 * JSON-LD `MedicalBusiness` da clínica (SE-03, AC 1 e 3), com os dados de `settings`.
 * O bairro vai em `streetAddress`, depois da rua e do número: `PostalAddress` não tem campo
 * próprio para ele. Sem `geo` nesta versão e sem `openingHoursSpecification` enquanto a
 * clínica não informa os horários (AD-040, 4); quando `opening_hours` tiver dados, o horário
 * entra numa tarefa própria, com o formato do schema.
 */
export function clinicaSchema(settings: PublicSettings, base: string): object {
  const site = semBarra(base);
  return {
    "@context": "https://schema.org",
    "@type": "MedicalBusiness",
    "@id": idDaClinica(site),
    name: settings.clinic_name,
    url: `${site}/`,
    telephone: [settings.phone_mobile, settings.phone_landline],
    email: settings.email,
    address: {
      "@type": "PostalAddress",
      streetAddress: `${settings.address_street}, ${settings.address_number}, ${settings.address_district}`,
      addressLocality: settings.address_city,
      addressRegion: settings.address_state,
      postalCode: settings.address_zip,
      addressCountry: "BR",
    },
    image: `${site}/brand/logo-plenitude.png`,
    founder: {
      "@type": "Person",
      "@id": idDaFundadora(site),
      name: settings.responsible_name,
    },
  };
}

/** JSON-LD `Person` da fundadora (SE-03, AC 2). Nunca "Dra." nem título de especialista. */
export function fundadoraSchema(base: string): object {
  const site = semBarra(base);
  return {
    "@context": "https://schema.org",
    "@type": "Person",
    "@id": idDaFundadora(site),
    name: SITE.responsible_name,
    jobTitle: SITE.responsible_title,
    worksFor: { "@type": "MedicalBusiness", "@id": idDaClinica(site), name: SITE.clinic_name },
  };
}

/** JSON-LD `FAQPage` com as perguntas e respostas de `/duvidas`, no mesmo texto (SE-03, AC 4). */
export function duvidasSchema(faq: FaqItem[]): object {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faq.map((q) => ({
      "@type": "Question",
      name: q.pergunta,
      acceptedAnswer: { "@type": "Answer", text: q.resposta },
    })),
  };
}
