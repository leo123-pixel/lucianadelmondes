import type { NavItem } from "./mobile-menu";

/** Menu principal, na ordem da captura (DS-02, AC 5). */
export const MAIN_NAV: NavItem[] = [
  { href: "/a-clinica", label: "A clínica" },
  { href: "/servicos", label: "Serviços" },
  { href: "/aparelhos-auditivos", label: "Aparelhos auditivos" },
  { href: "/duvidas", label: "Dúvidas" },
  { href: "/blog", label: "Blog" },
  { href: "/contato", label: "Contato" },
];

export const BOOKING_CTA: NavItem = { href: "/agendar", label: "Agendar avaliação" };
