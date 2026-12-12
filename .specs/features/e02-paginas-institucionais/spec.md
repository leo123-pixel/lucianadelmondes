# E2 Páginas institucionais Specification

**Approved**: 2026-12-10 - user: "aprovado"

## Problem Statement

O site ainda não tem nenhuma página pública além da raiz provisória. Sem a Home, A clínica, as páginas de serviço, Dúvidas, Contato, a landing de avaliação e a política de privacidade, o visitante não chega à avaliação auditiva nem ao WhatsApp, o Google não encontra a clínica em Campo Grande e os anúncios não têm para onde levar. Este épico monta essas páginas com os componentes do E1, seguindo as capturas e as regras do CFFa.

## Goals

- [ ] As 12 rotas deste épico respondem 200 e cada uma termina num CTA de avaliação ou de WhatsApp.
- [ ] Home, A clínica, Avaliação auditiva e a landing batem com as capturas, salvo o que `## Differences from the source` lista.
- [ ] Nenhuma página deste épico tem termo proibido, "Dra." ou rolagem lateral a 320 px, e todas passam no axe sem violação séria ou crítica.

## Out of Scope

| Feature | Reason |
| --- | --- |
| Vitrine, página do modelo, apps e acessórios, landing de aparelhos | E3 |
| Tabelas do banco (`settings`, modelos, posts, depoimentos) | E4; aqui só a leitura com fallback |
| Fluxo de agendamento e o seletor de horários embutido | E5 (ver Q18) |
| Listagem e páginas de artigo do blog | E11 |
| Metadata por página, sitemap, JSON-LD (inclusive FAQPage), banner de cookies, pixels e UTM | E13 |
| Lighthouse, revisão final de textos e checklist de lançamento | E14 |
| Palestras corporativas | Fora desta versão (CLAUDE.md) |
| Fotos reais da clínica e da Beltone | Pendências do ensaio e do kit Beltone; placeholders do E1 |

---

## Assumptions & Open Questions

| Assumption / decision | Chosen default | Rationale | Confirmed? |
| --- | --- | --- | --- |
| Q17 · Ordem: o E2 lê banco (modelos, depoimentos, artigos, `settings`) que só existe a partir do E4 | Fazer o E2 agora. Cada leitura tem fallback: `settings` cai em `content/site.ts`; modelos caem nos 3 placeholders da captura (Envision, Serene, Rely); depoimentos e artigos, sem dados, não mostram a seção | O plano permite adiantar páginas que não dependem do banco; o fallback já é o padrão do Footer (AD-006) e nada inventado vai ao ar | y (AD-024) |
| Q18 · A landing de avaliação desenha o seletor de horários do E5 | O E2 entrega a landing com um cartão "Escolha um horário" que leva a `/agendar?tipo=avaliacao`; o seletor entra no E5, que verifica esse trecho da captura | O seletor depende do motor de horários e da Server Action do E5 | y (AD-024) |
| Q19 · Home no celular: a captura tira depoimentos e blog, mostra 4 queixas em vez de 6 e muda textos | Mesmo conteúdo em todas as larguras (6 queixas, depoimentos e blog incluídos, textos do desktop); o arranjo segue a captura do celular (foto no hero, faixa 24 · Beltone · MS, cartões compactos, fileira de modelos com rolagem lateral) | O Google indexa a versão de celular; esconder conteúdo no celular perde texto e confunde o visitante | y (AD-024) |
| Q20 · Rodapé: a Home desenha o completo; A clínica e Avaliação auditiva, um compacto | Rodapé completo em todas as páginas do site; o mínimo (só a linha de identificação) só nas landings | Navegação e endereço iguais em toda página ajudam o visitante e o SEO local (NAP) | y (AD-024) |
| Q21 · O PRD pede endereço e mapa na Home; a captura não tem | Seguir a captura: endereço no rodapé, mapa só no Contato | O mapa pesa no carregamento; o Contato é o lugar dele | y (AD-024) |
| Q22 · Palestras corporativas estão fora desta versão, mas a captura cita "palestrante em empresas" (Home) e o marco "Empresas" (A clínica) | Tirar a frase da Home e o marco "Empresas" da linha do tempo; manter "docente no SENAC" | CLAUDE.md e PRD: palestras fora do site por enquanto | y (AD-024) |
| Q23 · O PRD pede FAQ específica na página de avaliação; a captura não tem | Acrescentar 4 perguntas antes do CTA final, no acordeão do FAQ da Home | Requisito do PRD; o acordeão já existe | y (AD-024) |
| Q24 · RF-01 pede WhatsApp flutuante em todas as páginas; a captura da landing não o mostra | Manter o botão flutuante na landing | RF-01 é Must; no tráfego pago, muita gente prefere o WhatsApp | y (AD-024) |
| Q25 · Páginas sem captura e dados pendentes (horário, estacionamento, acessibilidade) | Eu redijo os textos de Adaptação, Manutenção, Tampões, Dúvidas, Contato, Privacidade e 404 a partir do PRD, para a Luciana revisar. Dado pendente fica como marcador entre colchetes, como nas capturas, e o E14 barra o lançamento enquanto houver marcador. A política de privacidade é um rascunho para revisão jurídica | O PRD prevê que a Onbind redija; nada pendente é inventado | y (AD-024) |
| Cartão "Aparelho auditivo" dos serviços da Home | Leva a `/servicos/adaptacao-de-aparelho-auditivo`, que leva à vitrine | É o serviço; a vitrine é a página de produto | y (AD-024) |
| Teleconsulta (Q12) | "Para todo o MS" também na página de avaliação, no lugar de "para todo o MS e outras cidades" | Decisão do E1 até a clínica confirmar | y (AD-023) |
| Links para páginas de outros épicos (`/aparelhos-auditivos/*`, `/blog`, `/agendar`) | Os links já apontam para as rotas finais; até o épico chegar, respondem 404 | O lançamento (E14) só acontece com todos os épicos da Etapa 1 | y (plano) |

**Open questions:** none - Q17 a Q25 respondidas em 2026-12-10 ("pode terminar"), registradas em AD-024.

---

## User Stories

### P1: Layouts do site e das landings, e 404 ⭐ MVP

**User Story**: Como visitante, quero que toda página tenha o mesmo topo, rodapé e acesso ao WhatsApp, e que um endereço errado me leve de volta.

**Why P1**: Todas as outras páginas dependem desses layouts.

**Acceptance Criteria**:

1. Every page of the site group SHALL render the Header, the full Footer and the floating WhatsApp button.
2. Every landing page SHALL render the logo and the phone "(67) 99127-2015" as a `tel:` link in the top bar, without the menu, and end with the identification line "Plenitude Centro Auditivo · CNPJ 66.299.768/0001-16 · Luciana Delmondes, Fonoaudióloga · Política de privacidade".
3. WHEN a visitor opens a path that does not exist THEN the system SHALL answer with status 404 and a page with one H1, a link to the Home and the button "Agende sua avaliação auditiva" to `/agendar`.
4. WHERE a page defines its WhatsApp message the floating button SHALL open `wa.me` with that message, and every other page SHALL use the default message.

**Independent Test**: abrir `/a-clinica`, `/lp/avaliacao-auditiva` e `/nao-existe` e conferir topo, rodapé, botão do WhatsApp e status.

---

### P1: Home ⭐ MVP

**User Story**: Como adulto que começou a perder audição, ou familiar que decide, quero entender em uma página quem é a clínica e dar o primeiro passo.

**Why P1**: Porta de entrada do site e principal destino da busca local.

**Acceptance Criteria**:

1. WHEN a visitor opens `/` in a 1440 px window THEN the system SHALL show the page in `.specs/features/e02-paginas-institucionais/captures/home-desktop.png`.
2. WHEN a visitor opens `/` in a 390 px window THEN the system SHALL show the arrangement in `.specs/features/e02-paginas-institucionais/captures/home-mobile.png`, with the same sections and texts as the desktop.
3. The Home SHALL show the six complaint cards with the desktop capture's sentences, the sixth one dark with the link "Vamos entender juntos" to `/agendar`.
4. The service cards SHALL link "Avaliação auditiva" to `/servicos/avaliacao-auditiva`, "Aparelho auditivo" to `/servicos/adaptacao-de-aparelho-auditivo` and "Tampões sob medida" to `/servicos/tampoes-personalizados`.
5. The section "Como funciona a avaliação" SHALL open its first step with "Começamos pela sua história", in the clinic's voice.
6. WHEN the catalogue returns models marked as featured THEN the Home SHALL show up to 3 of them, each linking to `/aparelhos-auditivos/<slug>`.
7. IF the catalogue cannot be read or returns no featured model THEN the Home SHALL show the 3 placeholder models Beltone Envision, Beltone Serene and Beltone Rely.
8. WHEN at least one testimonial with written authorization on file exists THEN the Home SHALL show up to 3 of them, each with first name and city, under the title "Quem já passou por aqui".
9. IF no authorized testimonial exists or the database cannot be read THEN the Home SHALL not render the testimonial section.
10. WHEN at least one post is published THEN the Home SHALL show the 3 most recent, with category and reading time, and the link "Ver todos os artigos" to `/blog`.
11. IF no post is published or the database cannot be read THEN the Home SHALL not render the blog section.
12. The Home SHALL show the five questions of the capture's FAQ, read from the same source as `/duvidas`, in an accordion with the first one open.
13. The final call SHALL show "Escuta precisa.", the button "Agende sua avaliação auditiva" to `/agendar` and the button "(67) 99127-2015" as a `tel:` link.
14. The founder section SHALL show "24", the quote, the signature "Luciana" in Italianno, the text "Fonoaudióloga formada pela UCDB em 2001, docente no SENAC em Segurança no Trabalho." and the button "Conheça a clínica" to `/a-clinica`.

**Independent Test**: abrir `/` a 1440 e a 390 px com o banco vazio e com dados de exemplo, e comparar com as capturas.

---

### P1: A clínica ⭐ MVP

**User Story**: Como familiar que decide, quero conhecer a clínica e a fundadora antes de marcar.

**Why P1**: Credibilidade; meta de tempo na página.

**Acceptance Criteria**:

1. WHEN a visitor opens `/a-clinica` in a 1440 px window THEN the system SHALL show the page in `.specs/features/e02-paginas-institucionais/captures/a-clinica.png`.
2. The page SHALL use the first person only inside the founder section, and the clinic's "nós" everywhere else.
3. The founder timeline SHALL show 2001, SENAC and Hoje, and SHALL not mention Audibel or corporate talks.
4. The card "Representante oficial Beltone" SHALL link "Ver aparelhos" to `/aparelhos-auditivos`, and the card "Onde estamos" SHALL show the address and the landline "(67) 3301-9858" as a `tel:` link.
5. The page SHALL end with the three words Acolhimento, Experiência and Dedicação and the button "Agende sua avaliação auditiva" to `/agendar`.

**Independent Test**: abrir `/a-clinica` a 1440 e a 390 px e comparar com a captura.

---

### P1: Avaliação auditiva ⭐ MVP

**User Story**: Como quem desconfia que não ouve bem, quero saber o que acontece na avaliação antes de marcar.

**Why P1**: Principal serviço e principal CTA do site.

**Acceptance Criteria**:

1. WHEN a visitor opens `/servicos/avaliacao-auditiva` in a 1440 px window THEN the system SHALL show the page in `.specs/features/e02-paginas-institucionais/captures/servico-avaliacao-auditiva.png`.
2. The page SHALL show the breadcrumb Início / Serviços / Avaliação auditiva, each earlier level a link.
3. The button "Tirar dúvidas no WhatsApp" SHALL open `wa.me` with a message that names the hearing evaluation.
4. The page SHALL show four questions specific to the evaluation, in the accordion, before the final call.
5. The final button "Escolher dia e horário" SHALL link to `/agendar?tipo=avaliacao`.
6. The card "Teleconsulta" SHALL read "Orientação e acompanhamento a distância para todo o MS."

**Independent Test**: abrir a página a 1440 e a 390 px, comparar com a captura e seguir os dois botões.

---

### P1: Adaptação de aparelho auditivo ⭐ MVP

**User Story**: Como quem já sabe que precisa de aparelho, quero entender como a escolha e a adaptação acontecem.

**Why P1**: Prioridade alta no PRD; liga o serviço à vitrine.

**Acceptance Criteria**:

1. The page `/servicos/adaptacao-de-aparelho-auditivo` SHALL explain, in this order, the selection from the evaluation, the trial of the device, the fine tuning and the follow-up in stages.
2. The page SHALL link to `/aparelhos-auditivos` with the text "Ver aparelhos Beltone".
3. The page SHALL show the notice "A indicação do aparelho depende da avaliação auditiva e da adaptação com a fonoaudióloga."
4. The page SHALL end with the button "Agende sua avaliação auditiva" to `/agendar`.

**Independent Test**: abrir a página e seguir o link da vitrine e o CTA.

---

### P2: Manutenção e acompanhamento

**User Story**: Como quem já usa aparelho, inclusive de outra clínica, quero saber que a Plenitude cuida da manutenção.

**Why P2**: Prioridade média no PRD.

**Acceptance Criteria**:

1. The page `/servicos/manutencao-e-acompanhamento` SHALL cover periodic reviews, cleaning, adjustments, remote adjustment through the Beltone app and care for people who already use a hearing aid.
2. The page SHALL end with the button "Agende sua avaliação auditiva" to `/agendar` and the WhatsApp button.

**Independent Test**: abrir a página e conferir os cinco temas.

---

### P2: Tampões personalizados

**User Story**: Como nadador, músico ou paciente cirúrgico, quero saber se a clínica faz o tampão de que preciso.

**Why P2**: Prioridade média no PRD.

**Acceptance Criteria**:

1. The page `/servicos/tampoes-personalizados` SHALL show the four uses: pre or post-surgical, hearing protection at work (EPI), swimming and pre-mould for a musician's in-ear monitor.
2. The page SHALL end with the WhatsApp button with a message that names custom earplugs, and the button "Agende sua avaliação auditiva".

**Independent Test**: abrir a página e conferir os quatro usos e a mensagem do WhatsApp.

---

### P2: Índice de serviços

**User Story**: Como visitante, quero ver todos os serviços num lugar só.

**Why P2**: O menu "Serviços" precisa de destino.

**Acceptance Criteria**:

1. The page `/servicos` SHALL list the four services, each linking to its page, with "Avaliação auditiva" as the featured card.

**Independent Test**: abrir `/servicos` e seguir os quatro links.

---

### P1: Dúvidas frequentes ⭐ MVP

**User Story**: Como quem pesquisa antes de decidir, quero respostas diretas às dúvidas comuns.

**Why P1**: Prioridade alta no PRD; SEO de dúvidas.

**Acceptance Criteria**:

1. The page `/duvidas` SHALL show between 10 and 14 questions from `content/faq.ts`, covering real complaints and hearing aids (lifespan, battery, warranty, adaptation).
2. WHEN a visitor activates a question with a click, Enter or Space THEN the system SHALL show or hide its answer and expose the new expanded state to assistive technology.
3. The answer about warranty SHALL describe it in general terms and send the details to the clinic's service, with no value or payment condition.
4. The page SHALL end with the button "Agende sua avaliação auditiva" and the WhatsApp button.

**Independent Test**: abrir `/duvidas`, percorrer o acordeão só com o teclado.

---

### P1: Contato ⭐ MVP

**User Story**: Como quem quer falar com a clínica, quero todos os canais e o caminho até lá.

**Why P1**: Must no PRD (RF-05, RF-09, RF-12).

**Acceptance Criteria**:

1. The page `/contato` SHALL show WhatsApp, landline, e-mail, address, opening hours, Instagram and the parking and accessibility note, read from `settings` with the `content/site.ts` fallback.
2. WHILE the map has not been loaded the page SHALL show a static panel with the button "Carregar mapa" and make no request to a Google host.
3. WHEN a visitor uses "Carregar mapa" THEN the system SHALL load the Google Maps embed for Rua da Paz, 468, Campo Grande/MS in place of the panel.
4. The link "Como chegar" SHALL open Google Maps directions to the clinic's address in a new tab.
5. The page SHALL show the button "Agende sua avaliação auditiva" to `/agendar`.
6. IF the opening hours are empty THEN the page SHALL show the placeholder "[horários a confirmar]".

**Independent Test**: abrir `/contato`, conferir que nenhuma requisição vai ao Google antes do clique e que o mapa carrega depois.

---

### P1: Landing de avaliação ⭐ MVP

**User Story**: Como quem chega por um anúncio, quero marcar a avaliação sem me perder no site.

**Why P1**: Destino do tráfego pago; meta de conversão acima de 8%.

**Acceptance Criteria**:

1. WHEN a visitor opens `/lp/avaliacao-auditiva` in a 1440 px window THEN the system SHALL show the page in `.specs/features/e02-paginas-institucionais/captures/landing-avaliacao.png`, with the scheduling card of Q18.
2. The scheduling card SHALL show "Escolha um horário", "Avaliação · 40 min" and the button "Escolher dia e horário" to `/agendar?tipo=avaliacao`.
3. The page SHALL show no link to another page of the site except the scheduling links, the phone and the privacy policy.
4. WHEN at least one authorized testimonial exists THEN the landing SHALL show one, with first name and city; IF none exists THEN it SHALL not render the testimonial block.
5. The last button SHALL read "Agendar minha avaliação" and link to `/agendar?tipo=avaliacao`.

**Independent Test**: abrir a landing a 1440 e a 390 px, comparar com a captura e contar os links.

---

### P1: Política de privacidade ⭐ MVP

**User Story**: Como paciente, quero saber o que a clínica faz com os meus dados.

**Why P1**: Obrigatória pela LGPD.

**Acceptance Criteria**:

1. The page `/privacidade` SHALL name the controller (Plenitude Centro Auditivo, CNPJ and contact e-mail), the data collected by scheduling and by the hearing aid interest form, the purpose and legal basis of each, the service providers that process them, the retention period and the cookie categories.
2. The page SHALL explain how to ask for access, correction and deletion, through the e-mail `contato@plenitudecentroauditivo.com.br`.
3. The page SHALL state that the site collects no health data.
4. The page SHALL show the date of its last update.

**Independent Test**: ler a página e conferir os itens.

---

### P1: Telefones clicáveis ⭐ MVP

**User Story**: Como quem está no celular, quero ligar tocando no número.

**Why P1**: RF-12, Must.

**Acceptance Criteria**:

1. Every phone number shown on a page of this epic SHALL be a `tel:` link with the number in international format.
2. WHEN a visitor uses a phone link THEN the system SHALL call `track("phone_click")` with the page path and which line it was (mobile or landline).

**Independent Test**: clicar nos telefones de `/contato` e conferir o evento.

---

### P1: Conteúdo e conformidade das páginas ⭐ MVP

**User Story**: Como clínica, quero que nenhuma página fira o Código de Ética.

**Why P1**: CFFa é inegociável (CLAUDE.md).

**Acceptance Criteria**:

1. No page of this epic SHALL contain a term of `forbidden-terms.ts` or "Dra.".
2. Every page of this epic SHALL show the identification line in its footer.
3. Every page of this epic SHALL show Italianno at most once.
4. Outside the founder section, no page of this epic SHALL use the first person singular.
5. WHILE the viewport is 320 px wide, with the font at 100% or at 112.5%, no page of this epic SHALL scroll horizontally.
6. Every page of this epic SHALL pass axe with no serious or critical violation.

**Independent Test**: a varredura e2e de todas as rotas do épico.

---

### P1: WhatsApp flutuante nas landings ⭐ MVP

**User Story**: Como quem chega por um anúncio, quero falar com a clínica pelo WhatsApp sem sair da landing.

**Why P1**: Q24 (AD-024) manteve o botão na landing; a verificação do E2 (achado F1) mostrou que faltava.

**Acceptance Criteria**:

1. Every landing page SHALL render the floating WhatsApp button with the number of `settings`.

**Independent Test**: abrir `/lp/avaliacao-auditiva` e conferir o botão e o link `wa.me`.

---

## Edge Cases

- IF `settings` cannot be read THEN every page SHALL render the values of `content/site.ts`.
- IF the catalogue, the testimonials or the posts cannot be read THEN the Home SHALL render without error, as AC 7, 9 and 11 of the Home say.
- IF JavaScript is disabled THEN the FAQ answers SHALL be readable and the map panel SHALL keep the link "Como chegar".
- WHEN the root font is at 112.5% THEN no section SHALL overlap or cut its text.

---

## Requirement Traceability

| Requirement ID | Story | Phase | Status |
| --- | --- | --- | --- |
| PG-01 | P1: Layouts do site e das landings, e 404 (RF-01) | Tasks | Pending |
| PG-02 | P1: Home (RF-01, RF-05, RF-06) | Tasks | Pending |
| PG-03 | P1: A clínica | Tasks | Pending |
| PG-04 | P1: Avaliação auditiva | Tasks | Pending |
| PG-05 | P1: Adaptação de aparelho auditivo | Tasks | Pending |
| PG-06 | P2: Manutenção e acompanhamento | Tasks | Pending |
| PG-07 | P2: Tampões personalizados | Tasks | Pending |
| PG-08 | P2: Índice de serviços | Tasks | Pending |
| PG-09 | P1: Dúvidas frequentes | Tasks | Pending |
| PG-10 | P1: Contato (RF-05, RF-09, RF-12) | Tasks | Pending |
| PG-11 | P1: Landing de avaliação (RF-02) | Tasks | Pending |
| PG-12 | P1: Política de privacidade (LGPD) | Tasks | Pending |
| PG-13 | P1: Telefones clicáveis (RF-12) | Tasks | Pending |
| PG-14 | P1: Conteúdo e conformidade das páginas | Tasks | Pending |
| PG-15 | P1: WhatsApp flutuante nas landings (Q24, achado F1) | Tasks | Pending |

**Coverage:** 15 total, 15 mapped (PG-1 a PG-14 to T1 a T29; PG-15 to the verification fix, C67), 0 unmapped.

---

## Readings from verification

Readings of approved criteria that the Verifier asked to record (E2, round 1). They do not change the criteria.

- PG-01 AC1 (finding F9): "Full" is the footer of E1 with the same information at every width: Q20 decides which pages get it (all of the site group, the minimal one only on landings), and below 768 px the full footer shows in one column (AD-025, the user's answer of 2026-12-12: "sem o endereço nao, precisa ter as informações no rodapé").
- PG-14 AC4 (finding F4): The rule is about the voice of the clinic and of Luciana: the visitor's own voice that other criteria require stays out of the scan (the FAQ questions, the complaint cards and band, the last landing button, the testimonials and the "Quero conhecer" of the model card). The scan looks for pronouns and first-person verb forms (`src/lib/compliance/first-person.ts`).

---

## Differences from the source

| Source shows | Product shows | Confirmed |
| --- | --- | --- |
| Logo como imagem | Logotipo textual até a logo oficial chegar | y - AD-019 |
| Títulos em caixa mista (versalete) | Títulos em maiúsculas cheias | y - AD-020 |
| Header sem controle de fonte | Botão "A+" no Header | y - AD-018 |
| "Começo pela sua história" | "Começamos pela sua história" | y - AD-011 |
| Título "Conversas recuperadas" | Título "Quem já passou por aqui" | y - AD-011 |
| Depoimento "[NOME] · [EMPRESA]" | Primeiro nome e cidade em todos | y - AD-011 |
| Teleconsulta "para todo o MS e outras cidades" | "para todo o MS" | y - AD-023 |
| Seletor de dias e horários na landing de avaliação | Cartão "Escolha um horário" com o botão "Escolher dia e horário" para `/agendar?tipo=avaliacao`; o seletor entra no E5 | y - AD-024 |
| Home no celular sem depoimentos e blog, com 4 queixas e textos mais curtos | Mesmo conteúdo do desktop (6 queixas, depoimentos e blog), no arranjo da captura do celular | y - AD-024 |
| Seções de depoimentos e de blog sempre presentes | Só aparecem quando há depoimento autorizado ou post publicado | y - AD-024 |
| Rodapé compacto em A clínica e Avaliação auditiva | Rodapé completo em todas as páginas do site | y - AD-024 |
| "docente no SENAC em Segurança no Trabalho e palestrante em empresas" e o marco "Empresas" | Sem menção a palestras em empresas | y - AD-024 |
| Marco "Hoje" com "[Confirmar se o site cita a Audibel]" | Sem a Audibel | y - AD-024 |
| Página de avaliação sem perguntas frequentes | 4 perguntas da avaliação antes do convite final | y - AD-024 |
| Landing sem o botão flutuante do WhatsApp | Botão flutuante presente (RF-01) | y - AD-024 |
| Rodapé curto no celular (logo, WhatsApp, e-mail, Instagram e linha legal) | Rodapé com as mesmas informações do desktop, numa coluna | y - AD-025 |

## Sources

- ![home-desktop](captures/home-desktop.png) - binding - Home em 1440 px
- ![home-mobile](captures/home-mobile.png) - binding - Home em 390 px
- ![a-clinica](captures/a-clinica.png) - binding - A clínica em 1440 px
- ![servico-avaliacao-auditiva](captures/servico-avaliacao-auditiva.png) - binding - Avaliação auditiva em 1440 px
- ![landing-avaliacao](captures/landing-avaliacao.png) - binding - Landing de avaliação, sem menu, em 1440 px
- `docs/PRD.md`: mapa do site, RF-01, RF-05, RF-06, RF-09, RF-12, conformidade CFFa e LGPD, tom de voz.
- `docs/plan/PLAN.md` (E2-01 a E2-15) e `docs/plan/ROUTES.md`: rotas e dependências.
- `docs/design/README.md`: páginas sem tela seguem os componentes e o ritmo das telas existentes.

---

## Success Criteria

- [ ] Um visitante chega da Home à página `/agendar` em um clique, em qualquer largura.
- [ ] As capturas das quatro páginas desenhadas são julgadas iguais pelo sub-agente de telas.
- [ ] A varredura e2e das 12 rotas passa: termos proibidos, identificação, Italianno, 320 px e axe.
