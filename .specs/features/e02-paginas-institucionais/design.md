# E2 Páginas institucionais Design

## Architecture

- **Grupos de rota.** `src/app/(site)/layout.tsx` monta Header, `SiteFooter` e `WhatsAppButton` em volta de toda página do site. `src/app/(landing)/layout.tsx` monta só a barra com logo e telefone e o rodapé mínimo. `src/app/not-found.tsx` atende qualquer caminho inexistente. A página provisória `src/app/page.tsx` sai; a Home passa a ser `src/app/(site)/page.tsx`.
- **Conteúdo no código (AD-007).** Textos institucionais em `src/content/*.ts`: `faq.ts` (Dúvidas, FAQ da Home e da avaliação, uma fonte só), `whatsapp.ts` (mensagem por caminho), `paginas/*.ts` quando um texto longo não cabe bem no JSX. Dados da clínica sempre por `getPublicSettings()`.
- **Leituras do banco com fallback (AD-006, AD-024).** Três funções no padrão de `src/lib/settings.ts`, cada uma com um `fetcher` injetável para teste e `connection()` antes de ler:
  - `getFeaturedModels()` em `src/lib/catalog/featured.ts`: até 3 modelos ativos e em destaque; sem banco ou sem destaque, os 3 placeholders (Envision, Serene, Rely) de `src/content/modelos-placeholder.ts`.
  - `getAuthorizedTestimonials(limit)` em `src/lib/testimonials.ts`: só `authorization_on_file = true`, primeiro nome e cidade; sem banco, lista vazia.
  - `getLatestPosts(limit)` em `src/lib/blog/latest.ts`: só publicados com `published_at <= now()`, mais recentes primeiro; sem banco, lista vazia.
  As tabelas nascem no E4. Até lá a consulta falha e cai no fallback; nenhum dado inventado vai ao ar.
- **Seções da Home** em `src/components/home/*.tsx`, uma por bloco da captura, cada seção async lendo o que precisa dentro de `Suspense`, para a página continuar estática por fora (cacheComponents).
- **Componentes novos de E2:** `PhoneLink` (tel: e `phone_click`), `Accordion` (`details`/`summary`, legível sem JavaScript), `Breadcrumb`, `MapaSobDemanda` (painel estático; o iframe do Google só entra após o clique), `LandingHeader` e `LandingFooter`.
- **Mensagem do WhatsApp por página.** O botão flutuante lê o caminho atual e busca a mensagem em `content/whatsapp.ts`; caminhos sem mensagem usam a padrão.

## Testing

- Funções de leitura e conteúdo: Vitest com `fetcher` falso.
- Componentes: Testing Library.
- Páginas: Playwright por rota (`e2e/home.spec.ts`, `e2e/clinica.spec.ts`, `e2e/servicos.spec.ts`, `e2e/duvidas.spec.ts`, `e2e/contato.spec.ts`, `e2e/landing.spec.ts`, `e2e/privacidade.spec.ts`) e uma varredura de todas as rotas do épico (`e2e/pages.spec.ts`). As rotas novas também entram na lista de `e2e/rendered.spec.ts`, para as regras do E1 valerem nelas.
- Telas com captura: foto na largura da captura, julgada pelo sub-agente de telas.
