import { Cinzel, Cormorant_Garamond, Italianno, Jost } from "next/font/google";

// Só os pesos que os componentes usam (design.md). A Cinzel, dos títulos, e a
// Cormorant, do texto, são pré-carregadas: a troca tardia da Cormorant empurrava a Home (E14).
// next/font exige literais nas opções: o teste fonts.test.ts lê estas chamadas.

export const cinzel = Cinzel({
  subsets: ["latin"],
  weight: ["400"],
  display: "swap",
  variable: "--font-cinzel",
  preload: true,
});

export const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500"],
  style: ["normal", "italic"],
  display: "swap",
  variable: "--font-cormorant",
  preload: true,
});

export const jost = Jost({
  subsets: ["latin"],
  weight: ["400", "500"],
  display: "swap",
  variable: "--font-jost",
  preload: false,
});

export const italianno = Italianno({
  subsets: ["latin"],
  weight: ["400"],
  display: "swap",
  variable: "--font-italianno",
  preload: false,
});

export const fontVariables = [cinzel, cormorant, jost, italianno]
  .map((font) => font.variable)
  .join(" ");
