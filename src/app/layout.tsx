import type { Metadata } from "next";
import { fontVariables } from "./fonts";
import "./globals.css";

export const metadata: Metadata = {
  title: "Plenitude Centro Auditivo",
  description:
    "Clínica de audiologia em Campo Grande (MS). Avaliação auditiva, adaptação de aparelhos auditivos Beltone e acompanhamento.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="pt-BR" className={fontVariables}>
      <body>{children}</body>
    </html>
  );
}
