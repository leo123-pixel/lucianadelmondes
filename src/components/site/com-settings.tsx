import { connection } from "next/server";
import { Suspense, type ReactNode } from "react";
import { SITE, type PublicSettings } from "@/content/site";
import { getPublicSettings } from "@/lib/settings";

type Render = (settings: PublicSettings) => ReactNode;

async function Lido({ children }: { children: Render }) {
  // Lê o banco na requisição, nunca na pré-renderização do build.
  await connection();
  return children(await getPublicSettings());
}

/**
 * Trecho com dados de `settings` (endereço, telefones). Sai com content/site.ts e recebe
 * os dados do banco por streaming, como o rodapé.
 */
export function ComSettings({ children }: { children: Render }) {
  return (
    <Suspense fallback={children(SITE)}>
      <Lido>{children}</Lido>
    </Suspense>
  );
}

/** Endereço em uma linha: "Rua da Paz, 468, Jardim dos Estados, Campo Grande/MS". */
export function enderecoLinha(s: PublicSettings) {
  return `${s.address_street}, ${s.address_number}, ${s.address_district}, ${s.address_city}/${s.address_state}`;
}
