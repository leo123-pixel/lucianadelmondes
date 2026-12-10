import { connection } from "next/server";
import { Suspense } from "react";
import { SITE } from "@/content/site";
import { getPublicSettings, type SettingsFetcher } from "@/lib/settings";
import { Footer } from "./footer";

type SiteFooterProps = {
  /** Só para teste; em produção lê a view `public_settings`. */
  fetcher?: SettingsFetcher;
};

/** Rodapé com os dados de `settings`. Sem banco, `getPublicSettings` devolve content/site.ts. */
export async function SiteFooterContent({ fetcher }: SiteFooterProps) {
  // Lê o banco na requisição, nunca na pré-renderização do build.
  if (!fetcher) await connection();
  const settings = await getPublicSettings(fetcher);
  return <Footer settings={settings} />;
}

/**
 * Rodapé das páginas públicas. A leitura do banco fica dentro de Suspense: a página sai
 * com content/site.ts e o rodapé com os dados do banco chega por streaming.
 */
export function SiteFooter({ fetcher }: SiteFooterProps) {
  return (
    <Suspense fallback={<Footer settings={SITE} />}>
      <SiteFooterContent fetcher={fetcher} />
    </Suspense>
  );
}
