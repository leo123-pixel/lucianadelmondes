import type { Metadata } from "next";
import { FontSizeScript } from "@/components/site/font-size-toggle";
import { fontVariables } from "./fonts";
import "./globals.css";

export const metadata: Metadata = {
  title: "Plenitude Centro Auditivo",
  description:
    "Clínica de audiologia em Campo Grande (MS). Avaliação auditiva, adaptação de aparelhos auditivos Beltone e acompanhamento.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    // suppressHydrationWarning: o FontSizeScript pode pôr data-font-scale antes da hidratação.
    <html lang="pt-BR" className={fontVariables} suppressHydrationWarning>
      <head>
        <FontSizeScript />
      </head>
      <body>{children}</body>
    </html>
  );
}
