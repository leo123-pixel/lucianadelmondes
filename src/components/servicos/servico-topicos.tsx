import { Card } from "@/components/ui/card";

export type Topico = { titulo: string; texto: string };

/** Cartões claros com título e texto: os temas ou os usos de um serviço. */
export function ServicoTopicos({ topicos, colunas = 3 }: { topicos: Topico[]; colunas?: 2 | 3 }) {
  return (
    <ul
      className={`m-0 grid list-none grid-cols-1 gap-4 p-0 md:grid-cols-2 md:gap-5 ${
        colunas === 3 ? "lg:grid-cols-3" : ""
      }`}
      data-topicos=""
    >
      {topicos.map(({ titulo, texto }) => (
        <Card key={titulo} as="li" tone="light" flush className="reveal gap-3 p-8">
          <h3 className="m-0 text-[1.5rem] leading-[1.2] text-accent">{titulo}</h3>
          <p className="m-0 text-body-sm text-muted">{texto}</p>
        </Card>
      ))}
    </ul>
  );
}
