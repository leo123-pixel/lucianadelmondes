# Árvore de rotas · Next.js App Router

**Status**: rascunho para aprovação (2026-12-09).

Server Components por padrão. Client Components só onde há interação (menu mobile, filtros, fluxo de agendamento, editor). Mutações por Server Actions. Páginas públicas estáticas, revalidadas por tag quando o admin publica (AD-007).

```
src/
├── proxy.ts                           # 404 de modelo inativo, de link de agendamento inválido,
│                                      # de artigo não publicado e de página do blog além da última;
│                                      # protege /admin e põe X-Robots-Tag noindex nele (E7)
├── app/
│   ├── layout.tsx                     # html lang="pt-BR", fontes, banner de consentimento
│   ├── not-found.tsx                  # 404 com CTA; o do link inválido quando o proxy o marca
│   ├── sitemap.ts                     # /sitemap.xml: páginas públicas, modelos ativos e posts
│   │                                  # publicados, lido a cada requisição; banco fora = só as fixas (E13)
│   ├── robots.ts                      # /robots.txt: em produção (VERCEL_ENV) permite tudo, bloqueia
│   │                                  # /api/ e aponta o sitemap; fora dela, bloqueia tudo (E13)
│   ├── icon.png, apple-icon.png       # a orelha da logo, 32 e 180 px (E13); a imagem de
│   │                                  # compartilhamento é public/og/plenitude.png
│   │
│   ├── (site)/                        # layout com Header, Footer e WhatsApp flutuante
│   │   ├── layout.tsx
│   │   ├── page.tsx                                   # /
│   │   ├── a-clinica/page.tsx                         # /a-clinica
│   │   ├── servicos/
│   │   │   ├── page.tsx                               # /servicos
│   │   │   ├── avaliacao-auditiva/page.tsx
│   │   │   ├── adaptacao-de-aparelho-auditivo/page.tsx
│   │   │   ├── manutencao-e-acompanhamento/page.tsx
│   │   │   └── tampoes-personalizados/page.tsx
│   │   ├── aparelhos-auditivos/
│   │   │   ├── page.tsx                               # vitrine com filtros (?filtro=)
│   │   │   ├── [modelo]/page.tsx                      # generateStaticParams dos ativos
│   │   │   ├── apps-e-acessorios/page.tsx
│   │   │   └── comparar/page.tsx                      # Could (?m=a,b,c)
│   │   ├── duvidas/page.tsx
│   │   ├── blog/
│   │   │   ├── page.tsx                               # ?categoria=&q=&pagina= (lida na requisição)
│   │   │   └── [slug]/page.tsx                        # só publicado com a hora chegada; JSON-LD BlogPosting
│   │   ├── contato/page.tsx
│   │   └── privacidade/page.tsx
│   │
│   ├── (landing)/                     # sem menu, rodapé mínimo com identificação CFFa
│   │   ├── layout.tsx
│   │   └── lp/
│   │       ├── avaliacao-auditiva/page.tsx
│   │       └── aparelhos-auditivos/page.tsx
│   │
│   ├── (agenda)/                      # moldura das landings, com "Prefere conversar?" antes do telefone
│   │   ├── layout.tsx
│   │   ├── agendar/page.tsx                           # fluxo de 5 passos (?tipo=&modelo=&utm_*)
│   │   └── agendamento/[token]/
│   │       ├── page.tsx                               # reagendar ou cancelar pelo link do e-mail; noindex
│   │       └── not-found.tsx                          # "Este link não é válido…"
│   │
│   ├── design-system/page.tsx         # só fora de produção (404 em produção)
│   │
│   ├── admin/
│   │   ├── (auth)/
│   │   │   ├── login/page.tsx
│   │   │   ├── recuperar-senha/page.tsx
│   │   │   └── redefinir-senha/page.tsx
│   │   └── (painel)/                  # sidebar; papel lido do profile
│   │       ├── layout.tsx
│   │       ├── page.tsx                               # painel (Etapa 2)
│   │       ├── agenda/
│   │       │   ├── page.tsx                           # lista (Etapa 1), calendário (Etapa 2)
│   │       │   ├── disponibilidade/page.tsx
│   │       │   ├── bloqueios/page.tsx
│   │       │   ├── tipos/page.tsx                     # Etapa 2
│   │       │   └── novo/page.tsx                      # agendamento manual, Etapa 2
│   │       ├── pacientes/page.tsx                     # Etapa 2
│   │       ├── leads/page.tsx
│   │       ├── vitrine/
│   │       │   ├── page.tsx
│   │       │   ├── [id]/page.tsx                      # novo e edição
│   │       │   └── apps-e-acessorios/page.tsx         # Etapa 2
│   │       ├── blog/                                  # Etapa 2, só admin
│   │       │   ├── page.tsx
│   │       │   ├── [id]/page.tsx
│   │       │   └── midia/page.tsx
│   │       ├── depoimentos/page.tsx                   # Etapa 2, só admin
│   │       ├── usuarios/page.tsx                      # Etapa 2, só admin
│   │       └── configuracoes/page.tsx                 # só admin
│   │
│   └── api/
│       ├── horarios/route.ts          # GET ?tipo=: 200 { days } só com datas e inícios, ou 503;
│       │                              # sempre Cache-Control: no-store
│       ├── cron/lembretes/route.ts    # GET do Vercel Cron às 14:00 UTC (vercel.json): só com
│       │                              # Authorization: Bearer CRON_SECRET, senão 401 sem efeito;
│       │                              # 200 { sent } ou 500; sempre Cache-Control: no-store (E6)
│       └── google/callback/route.ts   # OAuth do Google Agenda, Etapa 2
│
├── components/                        # design system (E1)
├── content/                           # site.ts, faq.ts, textos institucionais
├── lib/
│   ├── compliance/forbidden-terms.ts  # lista única (AD-003)
│   ├── scheduling/                    # motor de slots, puro e testado
│   ├── supabase/                      # clientes server, browser, service
│   ├── analytics/                     # eventos de conversão
│   └── security/                      # rate limit, honeypot, tokens assinados
└── emails/                            # templates
```

`/agendar` e `/agendamento/[token]` ficam no grupo `(agenda)` (E5): sem menu, com o rodapé de identificação e o WhatsApp flutuante. O link de agendamento com assinatura errada ou sem token no banco responde 404 porque o `proxy.ts` confere o token antes de a página começar a responder e o reescreve para um caminho sem rota, com o cabeçalho que o `not-found.tsx` da raiz lê para mostrar o aviso do link.

`/blog` e `/blog/[slug]` (E11) leem o banco na requisição: o artigo agendado aparece na hora marcada sem revalidação. Os filtros da listagem ficam no endereço: `?categoria=<slug>` (desconhecida mostra todas), `?q=<texto>` (até 100 caracteres) e `?pagina=<n>` (o que não é inteiro positivo vira 1). A página além da última e o artigo que não está publicado com a hora chegada (rascunho, agendado, data futura ou slug inexistente) respondem 404 porque o `proxy.ts` confere antes de a página começar a responder e os reescreve para um caminho sem rota; as figuras dos artigos ficam em `public/img/blog`, fora de `/blog`.

O `.ics` do agendamento vai anexado aos e-mails de confirmação e de reagendamento (E6, Q44): não há rota de download. O lembrete da véspera sai pela `/api/cron/lembretes`, que o cron do `vercel.json` chama todo dia às 14:00 UTC (10:00 em Campo Grande).

Redirect em `next.config`: `/avaliacao-auditiva` → `/lp/avaliacao-auditiva` (301).

Menu principal: A clínica, Serviços, Aparelhos auditivos, Blog, Dúvidas, Contato e o botão "Agendar avaliação" (`/agendar`). As capturas mostram a ordem A clínica, Serviços, Aparelhos auditivos, Dúvidas, Blog, Contato; a captura vale.

Nenhuma rota de palestras corporativas nesta versão.
