import { describe, expect, it } from "vitest";
import { FIRST_PERSON_WORDS, findFirstPerson } from "./first-person";

/** Uma frase por forma, cada uma deve ser apanhada pela varredura. */
const MUST_FAIL: Record<(typeof FIRST_PERSON_WORDS)[number], string> = {
  eu: "Eu avalio a sua audição.",
  me: "Chamo-me Luciana.",
  mim: "Para mim, ouvir é conviver.",
  meu: "Este é o meu consultório.",
  meus: "Meus pacientes voltam a conversar.",
  minha: "A minha base é o SENAC.",
  minhas: "Minhas consultas são longas.",
  comigo: "Converse comigo.",
  sou: "Sou fonoaudióloga há 24 anos.",
  estou: "Estou aqui para ouvir você.",
  tenho: "Tenho 24 anos de experiência.",
  faço: "Faço cada ajuste com calma.",
  posso: "Posso ajudar na escolha.",
  quero: "Quero conhecer o modelo.",
  começo: "Começo pela sua história.",
  atendo: "Atendo cada paciente com calma.",
  atuo: "Atuo em audiologia desde 2001.",
  avalio: "Avalio a audição antes de indicar.",
  acredito: "Acredito no cuidado próximo.",
  acompanho: "Acompanho cada etapa.",
  ajudo: "Ajudo a família a entender.",
  cuido: "Cuido do aparelho com você.",
  escuto: "Escuto a sua queixa.",
  ouço: "Ouço o que você sente.",
  vejo: "Vejo pessoas voltarem a conversar.",
  explico: "Explico cada exame.",
  indico: "Indico o aparelho depois da avaliação.",
  converso: "Converso com a família.",
  recebo: "Recebo você na clínica.",
  fui: "Fui docente no SENAC.",
  fiz: "Fiz a especialização em audiologia.",
  escolhi: "Escolhi dedicar a vida à audição.",
  comecei: "Comecei em 2001.",
  formei: "Formei a minha base no SENAC.",
  dediquei: "Dediquei 24 anos à audiologia.",
  estudei: "Estudei audiologia.",
  trabalhei: "Trabalhei com segurança no trabalho.",
  aprendi: "Aprendi a escutar.",
  atendi: "Atendi milhares de pacientes.",
};

describe("first person scan", () => {
  it.each(Object.entries(MUST_FAIL))("catches %s", (word, sentence) => {
    expect(findFirstPerson(sentence)?.toLowerCase()).toBe(word);
  });

  it("catches the forms in capitals, as Cinzel headings render them", () => {
    expect(findFirstPerson("FAÇO O AJUSTE FINO")).toBe("FAÇO");
    expect(findFirstPerson("COMEÇO PELA SUA HISTÓRIA")).toBe("COMEÇO");
  });

  it("lets the clinic voice and words that contain the forms pass", () => {
    for (const sentence of [
      "Começamos pela sua história.",
      "Nós atendemos com calma e avaliamos a audição.",
      "Ouça a vida em plenitude.",
      "Mesmo conteúdo em todas as larguras.",
      "O meio do caminho, o mimo, a eucaristia.",
      "Teleconsulta para todo o MS.",
      "Sem fumo, com o seu tempo.",
    ]) {
      expect(findFirstPerson(sentence), sentence).toBeNull();
    }
  });
});
