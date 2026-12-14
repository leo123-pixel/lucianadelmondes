"use client";

import { useId, useState } from "react";
import { Button } from "@/components/ui/button";
import { AvisoPasso, Opcao, TituloPasso } from "./opcao";

export type TipoOpcao = {
  slug: string;
  name: string;
  description: string | null;
  durationMinutes: number;
};

export const TIPO_COPY = {
  titulo: "Qual atendimento?",
  semEscolha: "Escolha um atendimento para continuar.",
} as const;

type TipoStepProps = {
  tipos: TipoOpcao[];
  escolhido: string | null;
  onEscolher: (slug: string) => void;
  /** Só é chamado com um tipo escolhido. */
  onContinuar: () => void;
};

/** Passo 1 (BK-03, AC 1 a 3): um cartão por tipo online, na ordem recebida. */
export function TipoStep({ tipos, escolhido, onEscolher, onContinuar }: TipoStepProps) {
  const id = useId();
  const [semEscolha, setSemEscolha] = useState(false);

  return (
    <div className="flex flex-col gap-6">
      <TituloPasso id={`${id}-titulo`}>{TIPO_COPY.titulo}</TituloPasso>
      <div role="radiogroup" aria-labelledby={`${id}-titulo`} className="flex flex-col gap-4">
        {tipos.map((t) => (
          <Opcao
            key={t.slug}
            name="tipo"
            value={t.slug}
            checked={escolhido === t.slug}
            onSelect={(slug) => {
              setSemEscolha(false);
              onEscolher(slug);
            }}
            titulo={t.name}
            detalhe={t.description}
            lateral={`${t.durationMinutes} min`}
          />
        ))}
      </div>
      {semEscolha && <AvisoPasso>{TIPO_COPY.semEscolha}</AvisoPasso>}
      <div className="flex justify-end">
        <Button
          type="button"
          onClick={() => {
            if (escolhido) onContinuar();
            else setSemEscolha(true);
          }}
        >
          Continuar
        </Button>
      </div>
    </div>
  );
}
