"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";

/** Rota no Google Maps até o endereço, para abrir em nova aba. */
export function directionsHref(address: string) {
  return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(address)}`;
}

/** Mapa incorporado do Google para o endereço. */
export function embedSrc(address: string) {
  return `https://www.google.com/maps?q=${encodeURIComponent(address)}&output=embed`;
}

/**
 * Mapa sob demanda (PG-10): até o clique em "Carregar mapa" a página mostra um painel
 * estático e não faz nenhuma requisição ao Google. "Como chegar" é um link comum e
 * funciona sem JavaScript.
 */
export function MapaSobDemanda({ address }: { address: string }) {
  const [loaded, setLoaded] = useState(false);

  return (
    <div className="flex flex-col gap-5" data-mapa="">
      <div className="relative aspect-4/3 w-full overflow-hidden rounded-card border border-surface bg-raised">
        {loaded ? (
          <iframe
            src={embedSrc(address)}
            title={`Mapa: ${address}`}
            className="absolute inset-0 size-full border-0"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          />
        ) : (
          <div className="flex size-full flex-col items-center justify-center gap-6 p-8 text-center">
            <p className="m-0 text-body text-muted">{address}</p>
            <Button variant="outline" onClick={() => setLoaded(true)}>
              Carregar mapa
            </Button>
            <p className="m-0 text-body-sm text-muted">O mapa é carregado do Google Maps.</p>
          </div>
        )}
      </div>
      <Button
        href={directionsHref(address)}
        variant="link"
        target="_blank"
        rel="noopener noreferrer"
        className="self-start"
      >
        Como chegar
      </Button>
    </div>
  );
}
