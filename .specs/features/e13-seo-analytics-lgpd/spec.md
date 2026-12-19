# E13 SEO, analytics e LGPD Specification

**Approved**: 2026-12-16 - user: "Aprovar o spec" (resposta a "Aprova a spec do E13?")

## Problem Statement

O site está pronto para ser encontrado e medido, mas ainda não diz isso ao Google nem às ferramentas de anúncio. Metade das páginas não tem título e descrição próprios, não há sitemap, robots, imagem de compartilhamento nem dados estruturados da clínica, e só os cliques no WhatsApp e no telefone são registrados, sem ferramenta ligada. A política de privacidade já promete um aviso de cookies com as categorias Estatística e Marketing, que ainda não existe. Sem isso, o lançamento (E14) não mede os anúncios e não cumpre a LGPD.

## Goals

- [ ] Toda página pública tem título e descrição únicos, endereço canônico e imagem de compartilhamento.
- [ ] O Google recebe sitemap, robots e os dados estruturados da clínica, da fundadora e das dúvidas.
- [ ] Nenhum script de medição carrega antes do aceite; com o aceite, as 5 conversões chegam às ferramentas aceitas com página, UTMs e modelo.

## Out of Scope

| Feature | Reason |
| --- | --- |
| Criar as contas de GA4, Meta e Google Ads | Pendência da clínica; o código fica pronto e desligado sem os códigos (AD-040, 1) |
| Search Console e Perfil da Empresa no Google | E14 (RT-07, lançamento) |
| Horário de atendimento e coordenadas no schema | Pendência da clínica (AD-040, 4); entram quando `settings` tiver os dados |
| Google Tag Manager | AD-040, 1 |
| Logo nos e-mails | AD-039, 3: no lançamento (E14) |
| Painel de relatórios no admin | Etapa 2 |

---

## Assumptions & Open Questions

| Assumption / decision | Chosen default | Rationale | Confirmed? |
| --- | --- | --- | --- |
| Ferramentas | GA4 e Google Ads pelo `gtag.js`, Meta Pixel pelo `fbevents.js`, direto no site; códigos em `NEXT_PUBLIC_GA4_ID`, `NEXT_PUBLIC_META_PIXEL_ID`, `NEXT_PUBLIC_GOOGLE_ADS_ID` e um rótulo de conversão do Ads por evento | AD-040, 1 | y - AD-040 |
| Aviso de cookies | "Aceitar todos", "Só os necessários" e "Escolher" (Estatística e Marketing), mesmo destaque; validade de 12 meses; "Preferências de cookies" no rodapé | AD-040, 2; política de privacidade (PG-12) | y - AD-040 |
| Categorias | Estatística = GA4; Marketing = Meta Pixel e Google Ads | Texto já publicado na política de privacidade | y - AD-040 |
| Conversões | Os 5 eventos do PRD com `path`, `utm_*` e `model` quando houver | AD-040, 3; RF-07 | y - AD-040 |
| Evento "formulário enviado" | O site só tem os formulários de agendamento e de pedido de informação, que já têm evento próprio; `form_submitted` fica definido e é mandado também nesses dois envios, com `form` = `agendamento` ou `aparelho`, para quem quiser medir "qualquer formulário" | Sem formulário de contato no site; nada é inventado | y - aprovação da spec |
| Mapeamento para o Meta | WhatsApp e ligação = `Contact`; agendamento = `Schedule`; pedido de aparelho = `Lead`; formulário = evento personalizado `FormSubmitted` | Eventos padrão do Meta | y - aprovação da spec |
| Schema | MedicalBusiness na home e em `/a-clinica`; Person (founder) em `/a-clinica`; FAQPage em `/duvidas`; sem horário e sem coordenadas | AD-040, 4 | y - AD-040 |
| Indexação | Sitemap com páginas públicas, modelos ativos e artigos publicados; noindex em `/lp/*`, `/agendamento/*`, `/design-system` e na página 404; `/api/` bloqueado no robots; fora da produção, tudo noindex | AD-040, 5 | y - AD-040 |
| Produção | `VERCEL_ENV=production` define a produção; sem essa variável, o site se trata como fora da produção | Padrão da Vercel, onde o site vai rodar | y - aprovação da spec |
| Formato do título | "Página \| Plenitude Centro Auditivo", o separador que 7 páginas já usam (a recomendação de AD-040 dizia "·") | Consistência com o que já está no ar | y - aprovação da spec |
| Títulos e descrições | Os da tabela abaixo, com revisão final do Leonardo | AD-040, 6 | y - aprovação da spec |
| Imagem de compartilhamento | 1200 × 630, logo sobre o grafite e "Ouça a vida em plenitude."; artigos com capa usam a capa | AD-040, 7 | y - AD-040 |
| Ícone da aba | A orelha recortada da logo oficial, sem mudar o desenho, sobre fundo transparente, em 32 × 32 e 180 × 180 (Apple) | AD-040, 7 | y - AD-040 |

**Títulos e descrições das páginas sem metadados hoje** (as que já têm ficam como estão):

| Página | Título | Descrição |
| --- | --- | --- |
| `/` | Clínica de audiologia em Campo Grande \| Plenitude Centro Auditivo | Avaliação auditiva, adaptação de aparelhos auditivos Beltone e acompanhamento com a fonoaudióloga Luciana Delmondes, no Jardim dos Estados, em Campo Grande (MS). |
| `/a-clinica` | A clínica \| Plenitude Centro Auditivo | Conheça a Plenitude Centro Auditivo e a fonoaudióloga Luciana Delmondes, fundadora da clínica, em Campo Grande (MS). Representante oficial Beltone. |
| `/servicos` | Serviços \| Plenitude Centro Auditivo | Avaliação auditiva, adaptação de aparelho auditivo, manutenção e acompanhamento e tampões personalizados em Campo Grande (MS). |
| `/servicos/avaliacao-auditiva` | Avaliação auditiva em Campo Grande \| Plenitude Centro Auditivo | Audiometria tonal, logoaudiometria e imitanciometria com a fonoaudióloga Luciana Delmondes, no Jardim dos Estados, em Campo Grande (MS). |
| `/servicos/adaptacao-de-aparelho-auditivo` | Adaptação de aparelho auditivo \| Plenitude Centro Auditivo | Seleção a partir da avaliação, teste na clínica e adaptação de aparelhos auditivos Beltone, com retornos de acompanhamento em Campo Grande (MS). |
| `/servicos/manutencao-e-acompanhamento` | Manutenção e acompanhamento \| Plenitude Centro Auditivo | Limpeza, ajustes e retornos para conferir a audição e o funcionamento do aparelho auditivo ao longo do tempo, em Campo Grande (MS). |
| `/servicos/tampoes-personalizados` | Tampões personalizados \| Plenitude Centro Auditivo | Tampões e protetores moldados ao seu ouvido para natação, proteção da água, ruído no trabalho e pré-molde para ponto musical, em Campo Grande (MS). |
| `/duvidas` | Dúvidas sobre audição e aparelhos auditivos \| Plenitude Centro Auditivo | Respostas sobre perda auditiva, avaliação auditiva e aparelhos auditivos, da Plenitude Centro Auditivo, em Campo Grande (MS). |
| `/contato` | Contato \| Plenitude Centro Auditivo | Rua da Paz, 468, Jardim dos Estados, Campo Grande (MS). Telefones, WhatsApp e e-mail da Plenitude Centro Auditivo. |
| `/privacidade` | Política de privacidade \| Plenitude Centro Auditivo | Como a Plenitude Centro Auditivo trata os seus dados pessoais e os cookies do site. |
| `/blog` (só a descrição) | (mantido) | Artigos sobre audição, perda auditiva, zumbido e aparelhos auditivos, da Plenitude Centro Auditivo, em Campo Grande (MS). |
| `/lp/avaliacao-auditiva` (noindex) | Agende sua avaliação auditiva \| Plenitude Centro Auditivo | Avaliação auditiva com a fonoaudióloga Luciana Delmondes, em Campo Grande (MS). |

**Open questions:** none.

---

## User Stories

### P1: Página bem apresentada no Google e no compartilhamento ⭐ MVP

**User Story**: Como pessoa que procura uma clínica auditiva em Campo Grande, quero ver no Google e no WhatsApp um título, uma descrição e uma imagem que digam o que é cada página.

**Why P1**: É o que leva a visita orgânica e o compartilhamento (RT-05).

**Acceptance Criteria**:

1. The system SHALL dar a cada página pública um título e uma descrição únicos entre as páginas, os da tabela desta spec para as páginas que hoje não têm.
2. The system SHALL dar a cada página pública um endereço canônico absoluto, montado com `NEXT_PUBLIC_SITE_URL`, sem a parte `?…`.
3. The system SHALL dar a cada página pública as marcas Open Graph `og:title`, `og:description`, `og:url`, `og:type`, `og:locale` = `pt_BR` e `og:image`, e a marca `twitter:card` = `summary_large_image`.
4. WHEN a página não define imagem própria THEN o system SHALL usar a imagem padrão de 1200 × 630 com a logo sobre o grafite e o texto "Ouça a vida em plenitude.".
5. WHEN um artigo publicado tem capa THEN o system SHALL usar a capa como `og:image`; WHEN não tem THEN a imagem padrão.
6. The system SHALL mostrar na aba o ícone com a orelha da logo oficial, em 32 × 32, e o ícone Apple de 180 × 180.
7. The system SHALL ter um único `<h1>` em cada página pública.

**Independent Test**: Abrir `/`, `/a-clinica` e um artigo e ler as marcas `<title>`, `description`, `canonical` e `og:*` do HTML; abrir a imagem padrão.

---

### P1: Sitemap, robots e indexação ⭐ MVP

**User Story**: Como clínica, quero que o Google encontre as páginas públicas, os modelos e os artigos, e não as páginas internas.

**Why P1**: RT-05; evita conteúdo duplicado das landings e a indexação de links pessoais de agendamento.

**Acceptance Criteria**:

1. The system SHALL servir `/sitemap.xml` com os endereços absolutos das páginas públicas (`/`, `/a-clinica`, `/servicos` e os 4 serviços, `/aparelhos-auditivos`, `/aparelhos-auditivos/apps-e-acessorios`, `/duvidas`, `/contato`, `/privacidade`, `/blog`, `/agendar`), de cada modelo ativo e de cada artigo publicado com a hora chegada.
2. The system SHALL deixar fora do sitemap os modelos inativos, os artigos em rascunho, agendados ou com data futura, `/lp/*`, `/agendamento/*` e `/design-system`.
3. WHILE o ambiente é de produção (`VERCEL_ENV` = `production`) o system SHALL servir `/robots.txt` que permite tudo, bloqueia `/api/` e aponta o sitemap.
4. WHILE o ambiente não é de produção o system SHALL servir `/robots.txt` que bloqueia tudo e marcar toda página com `noindex`.
5. The system SHALL marcar com `noindex` as landings `/lp/*`, as páginas `/agendamento/*`, `/design-system` e a página de não encontrado.

**Independent Test**: Abrir `/sitemap.xml` e `/robots.txt` com e sem `VERCEL_ENV=production`; conferir o `noindex` de `/lp/avaliacao-auditiva`.

---

### P1: Dados estruturados da clínica ⭐ MVP

**User Story**: Como clínica, quero que o Google saiba o nome, o endereço, os telefones, a fundadora e as dúvidas, para aparecer bem na busca local.

**Why P1**: RT-06.

**Acceptance Criteria**:

1. WHEN a página é `/` ou `/a-clinica` THEN o system SHALL incluir um JSON-LD `MedicalBusiness` com `name`, `url`, `telephone` (os dois telefones de `settings`), `email`, `address` (`PostalAddress` com rua e número, bairro, cidade, UF, CEP e país BR, de `settings`), `image` (a logo) e `founder` apontando para a Person da Luciana.
2. WHEN a página é `/a-clinica` THEN o system SHALL incluir um JSON-LD `Person` com `name` "Luciana Delmondes", `jobTitle` "Fonoaudióloga" e `worksFor` a clínica.
3. The system SHALL deixar fora do `MedicalBusiness` o horário (`openingHoursSpecification`) enquanto `settings.opening_hours` estiver vazio, e as coordenadas (`geo`) nesta versão.
4. WHEN a página é `/duvidas` THEN o system SHALL incluir um JSON-LD `FAQPage` com cada pergunta e resposta mostradas na página, com o mesmo texto.
5. The system SHALL manter fora de todo JSON-LD preço, oferta, "Dra." e os termos proibidos da lista única.

**Independent Test**: Ler o JSON-LD de `/`, `/a-clinica` e `/duvidas` e comparar com `settings` e com o texto das dúvidas.

---

### P1: Aviso de cookies e escolha da pessoa ⭐ MVP

**User Story**: Como visitante, quero escolher se aceito cookies de estatística e de marketing, e mudar de ideia depois.

**Why P1**: RF-08 e LGPD: pixels só depois do aceite; a política de privacidade já promete isso.

**Acceptance Criteria**:

1. WHEN a pessoa abre qualquer página do site, das landings ou da agenda sem uma escolha guardada THEN o system SHALL mostrar o aviso de cookies com um texto curto, o link para `/privacidade` e os botões "Aceitar todos", "Só os necessários" e "Escolher", com o mesmo tamanho e o mesmo destaque.
2. WHEN a pessoa toca "Escolher" THEN o system SHALL mostrar as categorias "Estatística" e "Marketing", cada uma com uma caixa desmarcada e a frase da política de privacidade, e o botão "Salvar escolha".
3. WHEN a pessoa toca "Aceitar todos", "Só os necessários" ou "Salvar escolha" THEN o system SHALL guardar a escolha no navegador com a data, fechar o aviso e devolver o foco ao início do conteúdo.
4. WHILE existe uma escolha guardada com menos de 12 meses o system SHALL não mostrar o aviso.
5. WHEN a escolha guardada tem 12 meses ou mais THEN o system SHALL mostrar o aviso de novo, como se não houvesse escolha.
6. WHEN a pessoa toca "Preferências de cookies" no rodapé do site ou das landings THEN o system SHALL abrir o aviso já em "Escolher", com as caixas marcadas conforme a escolha guardada.
7. The system SHALL fazer o aviso funcionar só com teclado, com nome acessível "Aviso de cookies", alvos de pelo menos 44 × 44 px, contraste AA, texto de pelo menos 18 px e sem animação com `prefers-reduced-motion`.
8. The system SHALL não cobrir o botão flutuante do WhatsApp nem impedir a leitura da página enquanto o aviso está aberto.

**Independent Test**: Abrir `/` num navegador limpo, escolher "Só os necessários", recarregar e ver que o aviso não volta; abrir "Preferências de cookies" e mudar.

---

### P1: Ferramentas só depois do aceite ⭐ MVP

**User Story**: Como clínica, quero medir as visitas e os anúncios só de quem aceitou, para cumprir a LGPD.

**Why P1**: RF-08.

**Acceptance Criteria**:

1. WHILE não há escolha guardada, ou a escolha recusa uma categoria, o system SHALL não carregar nem chamar os scripts dessa categoria (Estatística: GA4; Marketing: Meta Pixel e Google Ads) e não gravar cookies dessas ferramentas.
2. WHEN a pessoa aceita uma categoria THEN o system SHALL carregar os scripts dela na mesma página, sem recarregar, e mandar a visita da página atual.
3. WHEN a pessoa retira o aceite de uma categoria THEN o system SHALL parar de mandar eventos dela a partir daquele momento.
4. IF o código de uma ferramenta não está configurado THEN o system SHALL não carregar essa ferramenta, mesmo com o aceite, sem erro na página.
5. WHEN a pessoa navega para outra página do site com uma categoria aceita THEN o system SHALL mandar a visita da nova página às ferramentas aceitas.

**Independent Test**: Num navegador limpo com códigos de teste configurados, ver que nenhum pedido vai a `googletagmanager.com` nem a `connect.facebook.net` antes do aceite, e que vai depois dele.

---

### P1: Conversões medidas ⭐ MVP

**User Story**: Como clínica, quero saber quais anúncios e páginas trazem contato, agendamento e pedido de informação.

**Why P1**: RF-07.

**Acceptance Criteria**:

1. WHEN a pessoa toca um link de WhatsApp THEN o system SHALL registrar `whatsapp_click` com `path`.
2. WHEN a pessoa toca um link de telefone THEN o system SHALL registrar `phone_click` com `path` e a linha (`mobile` ou `landline`).
3. WHEN um agendamento é concluído, pela agenda ou pelo cartão das landings THEN o system SHALL registrar `booking_completed` e `form_submitted` com `form` = `agendamento`, `path`, o tipo de atendimento, o `model` quando houver e os `utm_*` do endereço.
4. WHEN um pedido de informação de aparelho é enviado com sucesso THEN o system SHALL registrar `hearing_aid_lead` e `form_submitted` com `form` = `aparelho`, `path`, o `model` e os `utm_*` do endereço.
5. WHEN um evento é registrado e a Estatística está aceita THEN o system SHALL mandá-lo ao GA4 com o mesmo nome e os mesmos parâmetros.
6. WHEN um evento é registrado e o Marketing está aceito THEN o system SHALL mandá-lo ao Meta Pixel (`Contact`, `Schedule`, `Lead` ou `FormSubmitted`) e, se houver rótulo de conversão configurado para ele, ao Google Ads.
7. IF o envio do formulário falha THEN o system SHALL não registrar a conversão.
8. The system SHALL não mandar a nenhuma ferramenta nome, telefone, e-mail ou WhatsApp da pessoa, nem dado de saúde.

**Independent Test**: Com códigos de teste e Marketing aceito, concluir um agendamento com `?utm_source=meta` e ver os pedidos ao GA4 e ao Meta com os parâmetros.

---

## Edge Cases

- IF o navegador bloqueia o armazenamento local THEN o system SHALL mostrar o aviso a cada página e não carregar nenhuma ferramenta.
- IF um bloqueador de anúncios impede o carregamento de um script THEN o system SHALL seguir funcionando, sem erro na página.
- WHEN o banco está fora do ar THEN o system SHALL servir o sitemap só com as páginas fixas.
- WHEN a página é `/agendamento/*` THEN o system SHALL não carregar nenhuma ferramenta nem mandar nenhum evento, porque o endereço leva o token pessoal do agendamento (acrescentado em 2026-12-17, do achado F2 do Verifier).

---

## Requirement Traceability

| Requirement ID | Story | Phase | Status |
| --- | --- | --- | --- |
| SE-01 | P1: Página bem apresentada no Google e no compartilhamento | T1, T2, T3 | Verified |
| SE-02 | P1: Sitemap, robots e indexação | T1, T2, T4 | Verified |
| SE-03 | P1: Dados estruturados da clínica | T5 | Verified |
| CK-01 | P1: Aviso de cookies e escolha da pessoa | T6, T7, T8 | Verified |
| CK-02 | P1: Ferramentas só depois do aceite | T9, T12 | Verified |
| CV-01 | P1: Conversões medidas | T9, T10, T11, T12 | Verified |

**Coverage:** 6 total, 6 mapped to tasks, 0 unmapped.

---

## Sources

- `docs/PRD.md` RF-07, RF-08, RT-05, RT-06 e a seção LGPD
- `docs/prompt-claude-code.md` E13
- `.specs/STATE.md` AD-019, AD-038, AD-039 e AD-040
- `src/app/(site)/privacidade/page.tsx` - as categorias de cookies prometidas
- Nenhuma captura desenha o aviso de cookies: ele segue os componentes e a paleta do E1

---

## Success Criteria

- [ ] Nenhum pedido a ferramenta de medição antes do aceite, provado no navegador.
- [ ] Sitemap e robots corretos dentro e fora da produção.
- [ ] Os dados estruturados passam no validador de dados estruturados do Google (conferido no E14).
