/**
 * Dados públicos da clínica (PRD, seção Contexto). Fonte do fallback quando o banco não
 * responde e semente da tabela `settings` (E4). Os nomes dos campos seguem a view
 * `public_settings` (docs/plan/DATA-MODEL.md).
 */

export type OpeningHours = Array<{ days: string; hours: string }>;

export type PublicSettings = {
  clinic_name: string;
  cnpj: string;
  responsible_name: string;
  /** Nunca "Dra." (CFFa). */
  responsible_title: string;
  /** Registro no CRFa; só aparece com show_crfa ligado (C-05). */
  crfa: string | null;
  show_crfa: boolean;
  /** "Especialista em Audiologia" só com a flag ligada (C-07). */
  show_specialist_title: boolean;
  /** Formato de exibição. */
  phone_mobile: string;
  phone_landline: string;
  /** Só dígitos, com DDI, para wa.me (C-01). */
  whatsapp: string;
  email: string;
  address_street: string;
  address_number: string;
  address_district: string;
  address_city: string;
  address_state: string;
  address_zip: string;
  /** Vazio até a clínica confirmar (C-02). */
  opening_hours: OpeningHours;
  /** Sem @ (C-03). */
  instagram: string;
  tagline: string;
};

export const SITE: PublicSettings = {
  clinic_name: "Plenitude Centro Auditivo",
  cnpj: "66.299.768/0001-16",
  responsible_name: "Luciana Delmondes",
  responsible_title: "Fonoaudióloga",
  crfa: null,
  show_crfa: false,
  show_specialist_title: false,
  phone_mobile: "(67) 99127-2015",
  phone_landline: "(67) 3301-9858",
  whatsapp: "5567991272015",
  email: "contato@plenitudecentroauditivo.com.br",
  address_street: "Rua da Paz",
  address_number: "468",
  address_district: "Jardim dos Estados",
  address_city: "Campo Grande",
  address_state: "MS",
  address_zip: "79020-250",
  opening_hours: [],
  instagram: "lucianacdelmondes",
  tagline: "Ouça a vida em plenitude.",
};

/** Só dígitos, para links tel:. */
export function phoneHref(display: string) {
  return `tel:+55${display.replace(/\D/g, "")}`;
}
