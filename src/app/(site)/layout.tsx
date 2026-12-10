import { SiteShell } from "@/components/site/site-shell";

/** Páginas do site: Header, rodapé completo e WhatsApp flutuante (PG-01). */
export default function SiteLayout({ children }: LayoutProps<"/">) {
  return <SiteShell>{children}</SiteShell>;
}
