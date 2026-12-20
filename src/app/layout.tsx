import type { Metadata } from "next";
import { AvisoCookies } from "@/components/site/aviso-cookies";
import { FontSizeScript } from "@/components/site/font-size-toggle";
import { Medicao } from "@/components/site/medicao";
import { SCRIPT_AVISO_COOKIES } from "@/lib/consent/consentimento";
import { robotsDoAmbiente, urlDoSite } from "@/lib/seo/metadados";
import { fontVariables } from "./fonts";
import "./globals.css";

export const metadata: Metadata = {
  // Base dos endereços relativos das marcas; fora da produção, nada se indexa (SE-02, AC 4).
  metadataBase: new URL(urlDoSite() || "http://localhost:3000"),
  robots: robotsDoAmbiente(),
  title: "Plenitude Centro Auditivo",
  description:
    "Clínica de audiologia em Campo Grande (MS). Avaliação auditiva, adaptação de aparelhos auditivos Beltone e acompanhamento.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    // suppressHydrationWarning: o FontSizeScript e o script do aviso de cookies podem pôr
    // data-font-scale e data-aviso-cookies antes da hidratação.
    <html lang="pt-BR" className={fontVariables} suppressHydrationWarning>
      <head>
        <FontSizeScript />
        {/* Antes da primeira pintura: mostra o aviso que vem no HTML só sem escolha válida. */}
        <script dangerouslySetInnerHTML={{ __html: SCRIPT_AVISO_COOKIES }} />
      </head>
      <body>
        {/* Site, landings e agenda (CK-01): o aviso só aparece sem uma escolha guardada. Vem
            antes do conteúdo para ser o primeiro alcançado pelo teclado e pelo leitor de tela. */}
        <AvisoCookies />
        {children}
        {/* Ferramentas de medição só depois do aceite (CK-02). */}
        <Medicao />
      </body>
    </html>
  );
}
