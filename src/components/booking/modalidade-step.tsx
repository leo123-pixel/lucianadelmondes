"use client";

import { useId, useState } from "react";
import { Button } from "@/components/ui/button";
import type { Modality } from "@/lib/booking/book";
import { AvisoPasso, Opcao, TituloPasso } from "./opcao";

export const MODALIDADE_COPY = {
  titulo: "Como prefere ser atendido?",
  presencial: "Presencial",
  teleconsulta: "Teleconsulta",
  teleconsultaDetalhe: "Por vídeo, de onde você estiver",
  semEscolha: "Escolha como prefere ser atendido para continuar.",
} as const;

type ModalidadeStepProps = {
  /** Endereço da clínica, de `settings`, sob "Presencial". */
  endereco: string;
  escolhida: Modality | null;
  onEscolher: (modalidade: Modality) => void;
  onVoltar: () => void;
  /** Só é chamado com uma modalidade escolhida. */
  onContinuar: () => void;
};

/** Passo 2 (BK-03, AC 4): presencial ou teleconsulta, para os tipos que aceitam as duas. */
export function ModalidadeStep({
  endereco,
  escolhida,
  onEscolher,
  onVoltar,
  onContinuar,
}: ModalidadeStepProps) {
  const id = useId();
  const [semEscolha, setSemEscolha] = useState(false);
  const escolher = (valor: string) => {
    setSemEscolha(false);
    onEscolher(valor as Modality);
  };

  return (
    <div className="flex flex-col gap-6">
      <TituloPasso id={`${id}-titulo`}>{MODALIDADE_COPY.titulo}</TituloPasso>
      <div role="radiogroup" aria-labelledby={`${id}-titulo`} className="flex flex-col gap-4">
        <Opcao
          name="modalidade"
          value="presencial"
          checked={escolhida === "presencial"}
          onSelect={escolher}
          titulo={MODALIDADE_COPY.presencial}
          detalhe={endereco}
        />
        <Opcao
          name="modalidade"
          value="teleconsulta"
          checked={escolhida === "teleconsulta"}
          onSelect={escolher}
          titulo={MODALIDADE_COPY.teleconsulta}
          detalhe={MODALIDADE_COPY.teleconsultaDetalhe}
        />
      </div>
      {semEscolha && <AvisoPasso>{MODALIDADE_COPY.semEscolha}</AvisoPasso>}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <Button type="button" variant="outline" onClick={onVoltar}>
          Voltar
        </Button>
        <Button
          type="button"
          onClick={() => {
            if (escolhida) onContinuar();
            else setSemEscolha(true);
          }}
        >
          Continuar
        </Button>
      </div>
    </div>
  );
}
