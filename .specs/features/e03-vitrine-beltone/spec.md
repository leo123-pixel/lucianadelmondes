# E3 Vitrine Beltone pública Specification

**Approved**: 2026-12-13 - user: "Aprovar o spec"

## Problem Statement

Os links "Aparelhos auditivos", "Ver todos os aparelhos" e "Quero conhecer" já existem no site e respondem 404. Quem procura aparelho auditivo em Campo Grande não encontra a linha Beltone da clínica, não vê para quem cada modelo costuma ser indicado e não tem como deixar o contato. Este épico monta a vitrine, a página de cada modelo, apps e acessórios, a landing de aparelhos e o formulário de lead, sempre levando à avaliação auditiva ou ao WhatsApp, nunca à venda.

## Goals

- [ ] `/aparelhos-auditivos`, a página de cada modelo ativo, `/aparelhos-auditivos/apps-e-acessorios` e `/lp/aparelhos-auditivos` respondem 200; modelo inativo ou inexistente responde 404.
- [ ] A vitrine e a página do modelo batem com as capturas, salvo o que `## Differences from the source` lista.
- [ ] Um lead enviado pelo formulário fica salvo com nome, WhatsApp, modelo, origem, página, UTM e aceite; sem aceite, nada é salvo.
- [ ] Nenhuma página deste épico tem preço, termo proibido, "Dra." ou rolagem lateral a 320 px, e todas passam no axe sem violação séria ou crítica.

## Out of Scope

| Feature | Reason |
| --- | --- |
| Comparador de modelos (RF-11, Could) | Etapa 2 (ver Q30) |
| Cadastro de modelos, ordem, destaques, apps e lista de leads no admin | E9 |
| E-mail para a clínica a cada novo lead | E6 (E6-07) |
| Fluxo de agendamento e o modelo de interesse chegando ao agendamento salvo | E5 (E3-09 depende de E5-05); aqui só o link com `?modelo=` |
| Metadata, sitemap com modelos, JSON-LD, eventos de conversão com UTM guardada na sessão | E13 |
| Fotos e textos oficiais da Beltone e o selo aprovado | Pendências do kit Beltone (`docs/beltone`); placeholders do E1 |
| Confirmação de quais modelos a clínica trabalha | Pendência da cliente; o seed traz os 8 do PRD com marcador e o E14 barra o lançamento |
| Demais tabelas do E4 (posts, agenda, pacientes, depoimentos, settings) | E4 |

---

## Assumptions & Open Questions

| Assumption / decision | Chosen default | Rationale | Confirmed? |
| --- | --- | --- | --- |
| Q26 · Ordem: a vitrine e o lead precisam das tabelas `hearing_aid_models`, `hearing_aid_media`, `apps_accessories`, `model_apps` e `leads`, que o plano põe no E4, e do rate limit do E5 (E5-08) | Adiantar para o E3 só essas cinco tabelas (migrations locais, RLS, trigger de no máximo 3 destaques, seed com os 8 modelos do PRD) e o módulo de rate limit e honeypot; o E4 faz o resto. Alternativas: fazer o E4 inteiro antes do E3, ou fazer o E3 com um arquivo de conteúdo e deixar o formulário para depois do E4 | Mantém a ordem pedida (E3 antes do E4), entrega o formulário de lead (RF-10, Must) sem retrabalho e não toca o banco remoto | y (AD-027) |
| Q27 · O botão "Quero conhecer este aparelho" do topo da página do modelo: o PRD diz "WhatsApp com o nome do modelo e registro do lead", mas um clique no WhatsApp não traz nome nem telefone | O botão do topo abre o WhatsApp com uma mensagem que cita o modelo; o lead é registrado só pelo formulário, que tem nome, WhatsApp e aceite | Uma linha de lead sem nome nem contato não serve à clínica, e gravar sem aceite fere a LGPD | y (AD-027) |
| Q28 · A captura do modelo escreve "Sem compromisso de compra. A conversa começa pela sua audição." | Trocar por "Sem compromisso. A conversa começa pela sua audição." | "Compra" puxa o tom de loja que o CFFa e a voz da marca evitam | y (AD-027) |
| Q29 · Landing de aparelhos (`/lp/aparelhos-auditivos`) não tem captura | Layout das landings (sem menu, rodapé mínimo, WhatsApp flutuante) com: título e texto, "Agende sua avaliação auditiva" e WhatsApp; os 3 modelos em destaque; as 4 etapas "Como é a escolha"; o formulário de lead com o modelo a escolher; o botão final de avaliação. Textos redigidos para a Luciana revisar (regra de Q25) | Destino de anúncio: as mesmas peças da vitrine, sem saída para o resto do site | y (AD-027) |
| Q30 · Comparador de até 3 modelos (RF-11, Could) | Fica para a Etapa 2 | É Could, e a ficha de cada modelo ainda é marcador até o kit Beltone chegar | y (AD-027) |
| Q31 · Apps e acessórios: a captura da vitrine tem uma seção com 3 cartões; as rotas preveem também `/aparelhos-auditivos/apps-e-acessorios` | A seção da vitrine como a captura, com um link "Ver apps e acessórios" para a página própria, que lista todos os itens ativos de `apps_accessories` (HearMax, Tinnitus Calmer, HearPlus e acessórios) com os modelos compatíveis | Atende VT-03 sem pesar a vitrine | y (AD-027) |
| Q32 · As capturas da vitrine e do modelo não desenham o WhatsApp flutuante; RF-01 (Must) o pede em todas as páginas | Manter o botão flutuante nas duas; na página do modelo, a mensagem cita o modelo | Mesma decisão da landing de avaliação (Q24); RF-01 pede o nome do aparelho na mensagem | y (AD-027) |
| Filtros da vitrine | Um filtro por vez, no endereço (`?filtro=`), que funciona sem JavaScript: `discretos` (`is_discreet`), `recarregaveis` (`rechargeable`), `conectam-ao-celular` (`connectivity` contém `app` ou `bluetooth`), `perdas-profundas` (`hearing_loss_degrees` contém `profunda`); valor desconhecido mostra todos | Os 4 chips da captura; filtrar no servidor deixa a regra testável | y (padrão técnico) |
| Ordem dos modelos | `sort_order` crescente, depois nome | VT-02: a clínica ordena a grade | y (padrão técnico) |
| "Outros aparelhos Beltone" na página do modelo | Até 3 outros modelos ativos: primeiro os destaques, depois `sort_order`, sem o modelo da página | Mostra o que a clínica quer mostrar | y (padrão técnico) |
| Lead: validação, duplicidade e limite | Nome com 2 a 80 caracteres; WhatsApp com DDD, 10 ou 11 dígitos; aceite obrigatório; honeypot; no máximo 5 envios por IP em 1 hora; o mesmo WhatsApp com o mesmo modelo em 24 h não cria outra linha e mostra a mesma confirmação | Evita spam e duplicata sem expor ao visitante que o número já existia | y (padrão técnico) |
| Textos e dados que as capturas marcam entre colchetes (recursos, cores, ficha, perfil de uso, modelos disponíveis) | Entram no seed como marcadores entre colchetes, como nas capturas; o E14 barra o lançamento enquanto houver marcador | Regra de Q25 (AD-024): nada pendente é inventado | y (AD-024) |
| Confirmação do lead e mensagem de erro (sem captura) | "Recebemos seu contato. A Plenitude vai falar com você pelo WhatsApp." e "Não conseguimos enviar agora. Tente de novo ou fale conosco pelo WhatsApp." | Voz institucional; sem promessa de resultado | y (regra de Q25) |
| Larguras sem captura (celular) | Tudo funciona de 320 a 1440 px; no celular a grade vira uma coluna e a ficha vem depois do texto | Só há capturas de desktop | y (padrão técnico) |

**Open questions:** none - Q26 a Q32 respondidas em 2026-12-13 ("aceita as 7 recomendações da vitrine Beltone. Pode seguir."), registradas em AD-027.

---

## User Stories

### P1: Catálogo no banco ⭐ MVP

**User Story**: Como clínica, quero que os modelos, apps e leads fiquem no banco, para incluir ou tirar modelos sem depender da Onbind.

**Why P1**: Todas as páginas da vitrine e o formulário leem e gravam aqui (VT-01, VT-02, VT-05).

**Acceptance Criteria**:

1. The table `hearing_aid_models` SHALL have no column for price or any commercial condition.
2. IF a fourth model is marked `is_featured` THEN the database SHALL reject the change.
3. WHILE a visitor is anonymous the database SHALL return only models, media and apps whose model or item is active.
4. WHILE a visitor is anonymous the database SHALL neither read nor insert rows of `leads` directly.
5. The seed SHALL create the 8 models of the PRD (Envision, Commence, Serene, Achieve, Amaze, Rely, Boost Ultra, Boost Max S) as active, with the label, summary and "Indicado para" of `captures/vitrine.png`, and the apps HearMax, Tinnitus Calmer and HearPlus.
6. The catalog reader SHALL return the active models ordered by `sort_order` and then by name.

**Independent Test**: `supabase test db` e os testes do leitor com o seed.

---

### P1: Vitrine ⭐ MVP

**User Story**: Como quem procura aparelho auditivo, quero ver a linha Beltone e entender para quem cada modelo costuma ser indicado.

**Why P1**: Destino de todos os links "Aparelhos auditivos" do site.

**Acceptance Criteria**:

1. WHEN a visitor opens `/aparelhos-auditivos` in a 1440 px window THEN the system SHALL show the page in `.specs/features/e03-vitrine-beltone/captures/vitrine.png`.
2. The vitrine SHALL show one card per active model, in catalog order, each linking to `/aparelhos-auditivos/<slug>`.
3. WHEN a visitor uses one of the chips "Discretos", "Recarregáveis", "Conectam ao celular" or "Perdas profundas" THEN the system SHALL show only the models that match that filter and mark that chip as current.
4. WHEN a visitor uses "Todos" THEN the system SHALL show every active model.
5. IF a filter matches no model THEN the system SHALL show "Nenhum aparelho com esse filtro." and a link "Ver todos os aparelhos" to `/aparelhos-auditivos`.
6. The vitrine SHALL show, under the grid, "A indicação do aparelho depende da avaliação auditiva e da adaptação com a fonoaudióloga."
7. The vitrine SHALL end with the button "Agende sua avaliação auditiva" to `/agendar?tipo=avaliacao`.
8. IF the catalog cannot be read THEN the vitrine SHALL show "Não conseguimos carregar os aparelhos agora." with the buttons "Agende sua avaliação auditiva" and "Falar no WhatsApp", and answer 200.

**Independent Test**: abrir a vitrine a 1440 px, usar cada filtro e comparar com a captura.

---

### P1: Página do modelo ⭐ MVP

**User Story**: Como quem se interessou por um modelo, quero ver os recursos e falar com a clínica sobre ele.

**Why P1**: É onde o interesse vira contato (RF-10).

**Acceptance Criteria**:

1. WHEN a visitor opens the page of an active model in a 1440 px window THEN the system SHALL show the page in `.specs/features/e03-vitrine-beltone/captures/modelo.png`.
2. IF the slug belongs to no active model THEN the system SHALL answer 404.
3. Every model page SHALL show "A indicação do aparelho depende da avaliação auditiva e da adaptação com a fonoaudióloga."
4. The button "Agende sua avaliação auditiva" SHALL link to `/agendar?tipo=avaliacao&modelo=<slug>`.
5. The button "Quero conhecer este aparelho" SHALL open `wa.me` with a message that contains the model's name.
6. WHILE a visitor is on a model page the floating WhatsApp button SHALL use a message that contains the model's name.
7. The page SHALL show the breadcrumb Início, Aparelhos auditivos and the model's name, with links on the first two.
8. The specification list SHALL show Estilos, Bateria, Conexão, Apps and Grau de perda, each from the model's data, or a marker in brackets when the field is empty.
9. The section "Outros aparelhos Beltone" SHALL show up to 3 other active models, featured first, never the model of the page.
10. WHERE the model has media the gallery SHALL show each image with its alternative text; WHERE it has none the gallery SHALL show the labelled placeholder "[Foto oficial <nome>]".

**Independent Test**: abrir a página de um modelo, conferir aviso, links e o 404 de um slug inativo.

---

### P1: Formulário de lead ⭐ MVP

**User Story**: Como quem ainda não quer agendar, quero deixar meu contato para a clínica me chamar.

**Why P1**: RF-10, Must; meta de leads da vitrine.

**Acceptance Criteria**:

1. The lead form SHALL ask for Nome, WhatsApp, Aparelho de interesse and the consent "Li e aceito a política de privacidade" with a link to `/privacidade`, and nothing else.
2. WHILE the form is on a model page the field "Aparelho de interesse" SHALL come filled with that model.
3. WHEN a visitor sends the form with valid fields and the consent THEN the system SHALL save one lead with name, WhatsApp in digits, model, source, page path, the `utm_*` parameters of the page address, consent time, consent version and status `novo`, and show "Recebemos seu contato. A Plenitude vai falar com você pelo WhatsApp."
4. IF the consent is not checked THEN the system SHALL save nothing and show "Para enviar, aceite a política de privacidade." next to the checkbox.
5. IF the name has fewer than 2 or more than 80 characters, or the WhatsApp has not 10 or 11 digits with a valid DDD, THEN the system SHALL save nothing and show the error next to that field.
6. IF the honeypot field is filled THEN the system SHALL save nothing and show the same confirmation as a valid send.
7. IF the same IP sends more than 5 forms in 1 hour THEN the system SHALL save nothing and show "Muitas tentativas. Tente de novo mais tarde ou fale conosco pelo WhatsApp."
8. WHEN the same WhatsApp sends the same model again within 24 hours THEN the system SHALL keep one lead and show the same confirmation.
9. IF the lead cannot be saved THEN the system SHALL keep what the visitor typed and show "Não conseguimos enviar agora. Tente de novo ou fale conosco pelo WhatsApp."
10. The form SHALL work without JavaScript.

**Independent Test**: enviar o formulário com e sem aceite e conferir a linha em `leads`.

---

### P2: Apps e acessórios

**User Story**: Como quem usa ou vai usar aparelho, quero saber o que conecta ao celular e à TV.

**Why P2**: VT-03, Should.

**Acceptance Criteria**:

1. The vitrine SHALL show the section "Apps e acessórios" of `captures/vitrine.png` with a link "Ver apps e acessórios" to `/aparelhos-auditivos/apps-e-acessorios`.
2. The page `/aparelhos-auditivos/apps-e-acessorios` SHALL list every active app and accessory with name, description and, for each, the active models compatible with it, each linking to its page.
3. The page SHALL end with the button "Agende sua avaliação auditiva" to `/agendar?tipo=avaliacao`.

**Independent Test**: abrir a página e conferir os itens do seed.

---

### P1: Landing de aparelhos ⭐ MVP

**User Story**: Como quem chega por um anúncio de aparelho, quero ver os destaques e deixar meu contato sem me perder no site.

**Why P1**: Destino do tráfego pago de aparelhos (E3-07).

**Acceptance Criteria**:

1. The page `/lp/aparelhos-auditivos` SHALL use the landing layout: logo and phone without the menu, the minimal footer with the identification line and the floating WhatsApp button.
2. The landing SHALL show exactly the models marked as featured, up to 3; IF none is featured THEN it SHALL show the first 3 active models.
3. The landing SHALL show the lead form with "Aparelho de interesse" to choose, and save leads with source `lp_aparelhos`.
4. The page SHALL show no link to another page of the site except `/agendar`, `/privacidade`, the phone and WhatsApp.
5. The last button SHALL read "Agende sua avaliação auditiva" and link to `/agendar?tipo=avaliacao`.

**Independent Test**: abrir a landing, contar os links e enviar o formulário.

---

### P1: Conformidade das páginas do épico ⭐ MVP

**User Story**: Como clínica, quero que nenhuma página de aparelho fira o Código de Ética.

**Why P1**: CFFa é inegociável (CLAUDE.md); aparelho é onde o tom de loja mais aparece.

**Acceptance Criteria**:

1. No page of this epic SHALL contain a term of `forbidden-terms.ts`, "Dra." or a price.
2. Every page of this epic SHALL show the identification line in its footer.
3. Every phone number shown on a page of this epic SHALL be a `tel:` link in international format.
4. Outside the founder section, no page of this epic SHALL use the first person singular of the clinic's voice.
5. WHILE the viewport is 320 px wide, with the font at 100% or at 112.5%, no page of this epic SHALL scroll horizontally.
6. Every page of this epic SHALL pass axe with no serious or critical violation.

**Independent Test**: a varredura e2e de todas as rotas do épico.

---

## Edge Cases

- IF the catalog has no active model THEN the vitrine SHALL show "Nenhum aparelho com esse filtro." with the link "Ver todos os aparelhos" hidden, and the buttons of AC 8 of the vitrine.
- IF a model has no "Outros aparelhos" to show THEN the page SHALL not render that section.
- IF JavaScript is disabled THEN the filters and the lead form SHALL keep working.
- WHEN the root font is at 112.5% THEN no section SHALL overlap or cut its text.

---

## Requirement Traceability

| Requirement ID | Story | Phase | Status |
| --- | --- | --- | --- |
| AP-01 | P1: Catálogo no banco (VT-01, VT-02, VT-05) | Tasks | Pending |
| AP-02 | P1: Vitrine (VT-01) | Tasks | Pending |
| AP-03 | P1: Página do modelo (RF-01, RF-10) | Tasks | Pending |
| AP-04 | P1: Formulário de lead (RF-10, VT-05) | Tasks | Pending |
| AP-05 | P2: Apps e acessórios (VT-03) | Tasks | Pending |
| AP-06 | P1: Landing de aparelhos (E3-07) | Tasks | Pending |
| AP-07 | P1: Conformidade das páginas do épico (CFFa) | Tasks | Pending |

**Coverage:** 7 total, 7 mapped to tasks (T1 a T31, C1 a C51), 0 unmapped.

---

## Differences from the source

| Source shows | Product shows | Confirmed |
| --- | --- | --- |
| Logo como imagem | Logotipo textual até a logo oficial chegar | y - AD-019 |
| Títulos em caixa mista (versalete) | Títulos em maiúsculas cheias | y - AD-020 |
| Header sem controle de fonte | Botão "A+" no Header | y - AD-018 |
| Rodapé compacto (logo e uma linha) | Rodapé completo, com as mesmas informações no celular | y - AD-024, AD-025 |
| "Sem compromisso de compra. A conversa começa pela sua audição." | "Sem compromisso. A conversa começa pela sua audição." | y - AD-027 |
| Seção "Apps e acessórios" sem link | Link "Ver apps e acessórios" para a página própria | y - AD-027 |
| Vitrine e página do modelo sem o botão flutuante do WhatsApp | Botão flutuante em ambas; na página do modelo, com a mensagem que cita o modelo (RF-01) | y - AD-027 |
| Marcadores "[Foto oficial Beltone ...]" e ficha entre colchetes | Fotos oficiais do kit Beltone (GN ReSound) e ficha a partir das fichas técnicas; marcador só onde o kit não diz | y - AD-028 |
| "Outros aparelhos Beltone": Envision, Amaze e Rely | Os destaques do seed menos o modelo aberto, completados pela ordem (no Serene: Envision, Rely e Commence) | y - AP-03 AC 9, aprovado em 2026-12-13; destaques do seed (AD-028) |
| Marcador "[Selo oficial Beltone]" ao lado de "Representante oficial" | Logo oficial Beltone (PNG da página de logos da Beltone, sem alteração): branco sobre o escuro, azul CMYK294 sobre o claro; no hero da vitrine, a legenda fica sob o logo para o selo caber na linha dos botões | y - AD-029, AD-030 |
| Amostras de cor preenchidas (bege, cinza, grafite) na página do modelo | Três círculos vazios de contorno tracejado e "[cores conforme ficha Beltone]", até a Luciana mandar as cores de cada modelo | y - AD-030 |
| Vitrine e página do modelo cabem em 1440 × 4269 e 1440 × 3485, rodapé incluído | Páginas mais altas (cerca de 290 px e 200 px), pelo conteúdo aprovado (maiúsculas, rodapé completo, link de apps) e pelo aviso da vitrine em duas linhas; numa janela do tamanho da captura, o fim do rodapé fica fora | y - AD-030 |

## Sources

- ![vitrine](captures/vitrine.png) - binding - `/aparelhos-auditivos` em 1440 px
- ![modelo](captures/modelo.png) - binding - página do modelo (Beltone Serene) em 1440 px
- `docs/PRD.md`: vitrine Beltone, RF-01, RF-10, RF-11, VT-01 a VT-05, conformidade CFFa e LGPD.
- `docs/plan/PLAN.md` (E3-01 a E3-10), `docs/plan/ROUTES.md` e `docs/plan/DATA-MODEL.md`: rotas, tabelas e RLS.

---

## Success Criteria

- [ ] Um visitante chega da Home a um modelo e deixa o contato em menos de 1 minuto.
- [ ] Zero ocorrência de preço ou termo proibido nas páginas do épico.
- [ ] Todo lead salvo tem aceite e origem.
