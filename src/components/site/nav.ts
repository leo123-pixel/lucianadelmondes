import type { NavItem } from "./mobile-menu";
import { AGENDAR_HREF } from "@/content/agendamento";

/** Menu principal, na ordem da captura (DS-02, AC 5). */
export const MAIN_NAV: NavItem[] = [
  { href: "/a-clinica", label: "A clínica" },
  { href: "/servicos", label: "Serviços" },
  { href: "/aparelhos-auditivos", label: "Aparelhos auditivos" },
  { href: "/duvidas", label: "Dúvidas" },
  { href: "/blog", label: "Blog" },
  { href: "/contato", label: "Contato" },
];

export const BOOKING_CTA: NavItem = { href: AGENDAR_HREF, label: "Agendar avaliação" };
