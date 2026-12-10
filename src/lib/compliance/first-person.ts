/**
 * Marcas da primeira pessoa do singular (a voz da Luciana). Fora da seção da fundadora e
 * dos artigos assinados, o site fala como clínica, em "nós" (CLAUDE.md, PG-14 AC4).
 *
 * Pronomes e as formas verbais que o texto de uma fonoaudióloga pode usar. "Começo" é
 * também substantivo; o site não o usa assim.
 */
export const FIRST_PERSON_WORDS = [
  // Pronomes.
  "eu",
  "me",
  "mim",
  "meu",
  "meus",
  "minha",
  "minhas",
  "comigo",
  // Presente.
  "sou",
  "estou",
  "tenho",
  "faço",
  "posso",
  "quero",
  "começo",
  "atendo",
  "atuo",
  "avalio",
  "acredito",
  "acompanho",
  "ajudo",
  "cuido",
  "escuto",
  "ouço",
  "vejo",
  "explico",
  "indico",
  "converso",
  "recebo",
  // Pretérito.
  "fui",
  "fiz",
  "escolhi",
  "comecei",
  "formei",
  "dediquei",
  "estudei",
  "trabalhei",
  "aprendi",
  "atendi",
] as const;

/** Uma palavra inteira, com letras acentuadas: `\b` do JavaScript só conhece ASCII. */
export const FIRST_PERSON = new RegExp(
  `(?<!\\p{L})(?:${FIRST_PERSON_WORDS.join("|")})(?!\\p{L})`,
  "iu",
);

/** A primeira marca de primeira pessoa no texto, ou `null`. */
export function findFirstPerson(text: string): string | null {
  return text.match(FIRST_PERSON)?.[0] ?? null;
}
