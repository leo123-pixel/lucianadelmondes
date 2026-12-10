/**
 * Dúvidas frequentes: uma fonte só para `/duvidas`, o FAQ da Home e o da avaliação
 * auditiva (PG-02, PG-04, PG-09). As perguntas falam na voz de quem pergunta; as
 * respostas, na voz da clínica ("nós"). Textos para revisão da Luciana (Q25).
 */

export type FaqTema = "queixa" | "avaliacao" | "aparelho";

export type FaqItem = {
  id: string;
  pergunta: string;
  resposta: string;
  tema: FaqTema;
  /** Entra no FAQ da Home, na ordem da captura. */
  home?: true;
  /** Entra no FAQ da página de avaliação auditiva (Q23). */
  avaliacao?: true;
};

export const FAQ: FaqItem[] = [
  {
    id: "preciso-avaliacao",
    pergunta: "Como sei se preciso fazer uma avaliação auditiva?",
    resposta:
      "Se você pede para repetirem, aumenta o volume da TV ou se cansa em conversas em grupo, vale investigar. Quem costuma notar primeiro é a família.",
    tema: "queixa",
    home: true,
  },
  {
    id: "tempo-exame",
    pergunta: "Quanto tempo leva o exame?",
    resposta:
      "A avaliação leva cerca de 40 minutos: conversamos sobre a sua rotina, fazemos os exames em cabine e explicamos o resultado antes de você sair.",
    tema: "avaliacao",
    home: true,
  },
  {
    id: "exame-e-aparelho",
    pergunta: "Fazer o exame significa que vou precisar de aparelho?",
    resposta:
      "Não. A avaliação mostra como está a sua audição. O aparelho só é indicado quando faz sentido para o resultado e para a sua rotina, e essa decisão é tomada junto com você.",
    tema: "avaliacao",
    home: true,
  },
  {
    id: "zumbido",
    pergunta: "Zumbido tem relação com perda auditiva?",
    resposta:
      "Muitas vezes, sim. O zumbido pode acompanhar uma perda auditiva, mas também tem outras causas. A avaliação ajuda a entender o seu caso e o que fazer a partir dele.",
    tema: "queixa",
    home: true,
  },
  {
    id: "teleconsulta",
    pergunta: "Você atende por teleconsulta?",
    resposta:
      "Sim. Fazemos orientação e acompanhamento a distância para todo o MS. Os exames de audição são feitos na clínica, em cabine.",
    tema: "avaliacao",
    home: true,
  },
  {
    id: "preparo",
    pergunta: "Como me preparar para a avaliação?",
    resposta:
      "Se puder, evite lugares muito barulhentos nas horas anteriores. Traga exames de audição antigos, se tiver, e o seu aparelho, se já usar um.",
    tema: "avaliacao",
    avaliacao: true,
  },
  {
    id: "acompanhante",
    pergunta: "Posso levar alguém da família?",
    resposta:
      "Pode, e costuma ajudar. Quem convive com você muitas vezes percebe situações que passam despercebidas, e a conversa fica mais completa.",
    tema: "avaliacao",
    avaliacao: true,
  },
  {
    id: "exame-incomoda",
    pergunta: "O exame dói ou incomoda?",
    resposta:
      "Não dói. Na audiometria você fica na cabine, com fones, e responde aos sons que ouvir. Em alguns exames complementares dá para sentir uma leve pressão no ouvido, que passa logo.",
    tema: "avaliacao",
    avaliacao: true,
  },
  {
    id: "resultado",
    pergunta: "Quando fico sabendo do resultado?",
    resposta:
      "No mesmo atendimento. Mostramos o audiograma e explicamos, sem jargão, o que ele quer dizer na sua rotina e quais são os próximos passos.",
    tema: "avaliacao",
    avaliacao: true,
  },
  {
    id: "vida-util",
    pergunta: "Quanto tempo dura um aparelho auditivo?",
    resposta:
      "Com uso diário e manutenção em dia, um aparelho acompanha você por alguns anos. A vida útil depende do modelo e dos cuidados; na adaptação explicamos o que esperar do seu.",
    tema: "aparelho",
  },
  {
    id: "bateria",
    pergunta: "Aparelho auditivo usa pilha ou bateria recarregável?",
    resposta:
      "Existem os dois. Os recarregáveis passam a noite no carregador; os de pilha usam baterias próprias, trocadas de tempos em tempos. A melhor opção depende da sua rotina e de como você se sente manuseando peças pequenas.",
    tema: "aparelho",
  },
  {
    id: "garantia",
    pergunta: "Os aparelhos têm garantia?",
    resposta:
      "Sim. Os aparelhos Beltone têm garantia do fabricante, e prazo e cobertura variam conforme o modelo. Explicamos tudo no atendimento, antes da escolha.",
    tema: "aparelho",
  },
  {
    id: "adaptacao",
    pergunta: "Como é a adaptação ao aparelho?",
    resposta:
      "É gradual. Nas primeiras semanas o cérebro volta a se acostumar com sons que estavam esquecidos. Fazemos ajustes finos em retornos combinados até o som ficar confortável para você.",
    tema: "aparelho",
  },
  {
    id: "discricao",
    pergunta: "O aparelho auditivo aparece muito?",
    resposta:
      "Hoje há modelos bem discretos, alguns quase invisíveis. A escolha leva em conta o resultado da avaliação, o formato da orelha e a sua rotina.",
    tema: "aparelho",
  },
];

/** As 5 perguntas do FAQ da Home, na ordem da captura. */
export const FAQ_HOME = FAQ.filter((q) => q.home);

/** As 4 perguntas próprias da página de avaliação auditiva. */
export const FAQ_AVALIACAO = FAQ.filter((q) => q.avaliacao);
