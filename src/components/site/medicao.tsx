"use client";

import { usePathname, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useRef } from "react";
import { ouvirCliques } from "@/lib/analytics/cliques";
import { carregarFerramentas, enviarVisita } from "@/lib/analytics/ferramentas";
import {
  assinarConsentimento,
  type Categorias,
  lerConsentimento,
} from "@/lib/consent/consentimento";

/**
 * Medição no layout raiz (CK-02): carrega as ferramentas das categorias aceitas, manda a
 * visita a cada rota e, quando a pessoa aceita uma categoria, a visita da página aberta,
 * sem recarregar, e registra os cliques em WhatsApp e telefone. Não desenha nada.
 */
function MedicaoDaRota() {
  const pathname = usePathname();
  const busca = useSearchParams();
  const escolha = useRef<Categorias | null>(null);

  useEffect(() => {
    escolha.current = lerConsentimento();
    carregarFerramentas(escolha.current);
    return assinarConsentimento((nova) => {
      const antes = escolha.current;
      escolha.current = nova;
      carregarFerramentas(nova);
      // Só as categorias que acabaram de ser aceitas recebem a visita da página aberta.
      const so = {
        estatistica: !!nova?.estatistica && !antes?.estatistica,
        marketing: !!nova?.marketing && !antes?.marketing,
      };
      if (so.estatistica || so.marketing)
        enviarVisita(location.pathname + location.search, nova, undefined, so);
    });
  }, []);

  // Cliques em WhatsApp e telefone de qualquer página (CV-01, AC 1 e 2).
  useEffect(() => ouvirCliques(), []);

  const consulta = busca.toString();
  useEffect(() => {
    enviarVisita(consulta ? `${pathname}?${consulta}` : pathname);
  }, [pathname, consulta]);

  return null;
}

export function Medicao() {
  // `useSearchParams` pede um limite de Suspense para a página continuar estática.
  return (
    <Suspense fallback={null}>
      <MedicaoDaRota />
    </Suspense>
  );
}
