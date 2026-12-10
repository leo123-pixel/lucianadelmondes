# E1 Design system Specification

**Approved**: 2026-12-09 - user: "ok para as recomendações, pode seguir"

## Problem Statement

Todas as telas do canvas usam a mesma linguagem: grafite com ouro, Cinzel em caixa alta, Cormorant Garamond no texto, Jost na interface, fio dourado e animações suaves. Sem um design system, cada página copia estilos soltos, o contraste e as regras do Manual se perdem e o Lighthouse sofre. Este épico entrega tokens, componentes e utilitários que as páginas de E2, E3, E5 e E11 montam.

## Goals

- [ ] Toda cor usada no site vem dos 7 tokens do Manual.
- [ ] Todo componente passa em axe sem violação séria ou crítica e tem alvo ≥ 44 px.
- [ ] Com `prefers-reduced-motion: reduce`, nenhuma animação roda.

## Out of Scope

| Feature | Reason |
| --- | --- |
| Páginas completas | E2, E3, E5, E11 |
| Fotos reais da clínica e da Beltone | Pendências C-04 e C-10; aqui só placeholders |
| Biblioteca de animação JS | Prompt pede CSS; só se necessária e leve |
| Modo escuro do sistema operacional | Não pedido; o site alterna seções grafite e off-white por desenho |

---

## Assumptions & Open Questions

| Assumption / decision | Chosen default | Rationale | Confirmed? |
| --- | --- | --- | --- |
| Manual de Marca e BRAND.md ausentes (Q2) | Paleta e fontes do PRD, seção Identidade visual | Única fonte disponível; revisar quando o Manual chegar | y (AD-019) |
| Logo oficial ausente (Q2) | Logotipo textual "PLENITUDE · CENTRO AUDITIVO" em Cinzel, componente `Logo` trocável | A captura mostra a imagem quebrada; nada é inventado no lugar da logo | y (AD-019) |
| Selo Beltone ausente | Componente `SeloBeltone` com placeholder "[SELO OFICIAL BELTONE]", como na captura | Regra de marca Beltone: só arte aprovada | y (PRD) |
| Texto do rodapé sobre teleconsulta (Q12) | "Teleconsulta para todo o MS" | É o que a captura da Home mostra; a cliente ainda pode ajustar | y |
| Controle de aumentar fonte (Q16) | Botão "A+" no Header, alterna 100% e 112,5%, guardado em `localStorage` | RT-08 pede a opção; nenhuma tela a desenha | y (AD-018) |
| Estilo | Tailwind CSS com tokens no tema | Prompt, seção 3 | y (prompt) |
| Uso de Italianno | Um componente `Assinatura` que só pode aparecer uma vez por página; teste de varredura conta ocorrências | Regra do Manual citada no prompt | y (prompt) |

**Open questions:** none - all resolved or logged above.

---

## User Stories

### P1: Tokens e tipografia da marca ⭐ MVP

**User Story**: Como desenvolvedor, quero tokens de cor e classes tipográficas do Manual para que nenhuma página use cor ou fonte fora da marca.

**Why P1**: Base de todos os componentes.

**Acceptance Criteria**:

1. The Tailwind theme SHALL define exactly these colors: ouro `#D6A94C`, grafite `#1D1D1C`, off-white `#F3F3F2`, ouro luz `#F2DC9B`, bronze `#8C6A2E`, grafite médio `#383837`, cinza névoa `#C6C6C4`.
2. The system SHALL load Cinzel, Cormorant Garamond, Jost and Italianno through `next/font/google` with only the weights the components use.
3. The heading classes SHALL render Cinzel in uppercase with font-weight 400.
4. The body text classes SHALL render at a computed size of at least 18 px.
5. IF a component sets ouro `#D6A94C` as text color on an off-white background THEN the token lint test SHALL fail.
6. The `Assinatura` component SHALL render Italianno and SHALL appear at most once per page.

**Independent Test**: página `/design-system` mostra a paleta e a escala tipográfica; o teste de tokens compara os hex.

---

### P1: Componentes base das telas ⭐ MVP

**User Story**: Como desenvolvedor, quero Botão, Section, Eyebrow, FioDourado, Card, Header, Footer e WhatsApp flutuante iguais às capturas para montar qualquer página.

**Why P1**: Estão em todas as páginas.

**Acceptance Criteria**:

1. WHEN the `/design-system` page is opened at 1440 px THEN the Header, buttons, cards and Footer SHALL match their look in `.specs/features/e01-design-system/captures/home-desktop.png`.
2. WHEN the `/design-system` page is opened at 390 px THEN the Header, buttons, cards and Footer SHALL match their look in `.specs/features/e01-design-system/captures/home-mobile.png`.
3. The Button SHALL offer the variants primary (ouro fill), outline (contorno claro sobre grafite) and link with arrow, each with a hit area of at least 44 × 44 px.
4. WHEN a Button or link receives keyboard focus THEN the system SHALL show a visible focus ring with contrast of at least 3:1 against the background.
5. The Header SHALL show, in this order, the logo, "A clínica", "Serviços", "Aparelhos auditivos", "Dúvidas", "Blog", "Contato" and the button "Agendar avaliação".
6. WHEN a visitor uses the menu button at 390 px THEN the Header SHALL open a menu that traps focus and closes on Escape.
7. The Footer SHALL show "Plenitude Centro Auditivo · CNPJ 66.299.768/0001-16 · Luciana Delmondes, Fonoaudióloga" from `settings`.
8. WHERE `settings.show_crfa` is true the Footer SHALL append the CRFa number after "Fonoaudióloga".
9. WHERE `settings.show_specialist_title` is true the Footer SHALL append "Especialista em Audiologia".
10. The Footer SHALL render "Representante oficial Beltone" in its own block, separate from the Plenitude logo.
11. The system SHALL never render the string "Dra." in any component.
12. WHEN a visitor uses the floating WhatsApp button THEN the system SHALL open `https://wa.me/5567991272015` with the page's prefilled message.
13. WHEN a visitor uses the floating WhatsApp button THEN the system SHALL emit the analytics event `whatsapp_click` with the page path.

**Independent Test**: abrir `/design-system` em 1440 px e 390 px, comparar com as capturas, navegar só com teclado.

---

### P1: Componentes de conteúdo ⭐ MVP

**User Story**: Como desenvolvedor, quero Audiograma, SeloBeltone, CardModelo e a faixa de queixas prontos para Home, vitrine e serviços.

**Why P1**: Aparecem na Home, que é a primeira entrega visível.

**Acceptance Criteria**:

1. The Audiograma SHALL render an SVG with the frequencies 250, 500, 1k, 2k, 4k, 6k and 8k Hz and the caption "Ilustrativo · cada audiograma é lido junto com a sua história".
2. The Audiograma SHALL expose a text alternative that describes the curve to screen readers.
3. The CardModelo SHALL accept image, label, name, summary and slug, and its props type SHALL have no price field.
4. WHEN a visitor uses "Quero conhecer" on a CardModelo THEN the system SHALL navigate to `/aparelhos-auditivos/<slug>`.
5. The SeloBeltone SHALL render only the authorized artwork, or the placeholder "[SELO OFICIAL BELTONE]" while the artwork is missing.
6. The faixa de queixas SHALL show the six complaints of the Home capture in a horizontal loop.
7. WHEN the faixa de queixas receives hover or focus THEN the system SHALL pause its movement.

**Independent Test**: os quatro componentes na página `/design-system`, comparados com a Home.

---

### P1: Movimento com respeito ao usuário ⭐ MVP

**User Story**: Como visitante sensível a movimento, quero que o site funcione sem animação; como visitante comum, quero as animações das telas.

**Why P1**: Acessibilidade é requisito (RT-08) e as animações são parte da marca.

**Acceptance Criteria**:

1. WHILE `prefers-reduced-motion: reduce` is active the system SHALL run no animation or transition longer than 0 ms.
2. IF the browser does not support `animation-timeline: view()` THEN every revealed element SHALL be visible without scrolling effects.
3. WHEN a reveal element enters the viewport in a supporting browser THEN the system SHALL fade it in through `animation-timeline: view()`.
4. The system SHALL provide keyframes for the sound-wave rings, the floating ear symbol, the complaints band and the audiogram curve drawing.

**Independent Test**: Playwright com `reducedMotion: 'reduce'` não vê animação; com o recurso desligado, o conteúdo segue visível.

---

### P1: Tamanho de fonte ajustável ⭐ MVP

**User Story**: Como visitante com dificuldade de leitura, quero aumentar a fonte do site.

**Why P1**: RT-08 pede a opção explicitamente.

**Acceptance Criteria**:

1. WHEN a visitor uses the "A+" control in the Header THEN the system SHALL set the root font size to 112.5%.
2. WHEN a visitor uses the control again THEN the system SHALL return the root font size to 100%.
3. WHEN a visitor returns to the site THEN the system SHALL apply the last chosen size before first paint.

**Independent Test**: clicar "A+", recarregar e ver o texto maior.

---

### P1: Lista única de termos proibidos ⭐ MVP

**User Story**: Como Onbind, quero uma função que acha termos proibidos pelo CFFa para que a varredura do site e o admin usem a mesma regra.

**Why P1**: AD-003; E9, E10 e E14 dependem dela.

**Acceptance Criteria**:

1. The function `findForbiddenTerms(text)` SHALL return every occurrence of "grátis", "gratuito", "gratuita", "teste grátis", "R$", "parcel", "desconto", "promoção", "sorteio", "compre" and "Dra." with its position.
2. The function SHALL match regardless of letter case and of accents.
3. IF the text contains an allowed phrase from the exceptions list THEN the function SHALL not report the term inside that phrase.
4. The function SHALL return an empty list for a text with no forbidden term.

**Independent Test**: suíte de unidade com um caso por termo, por variação e por exceção.

---

### P1: Ajustes da verificação, round 1 ⭐ MVP

**Approved**: 2026-12-10 - user: "ok, siga as recomendações e corrija tudo"

**User Story**: Como visitante e como Onbind, quero os componentes iguais às capturas da Home e as regras sem as brechas que a verificação achou.

**Why P1**: O Verifier e o sub-agente de telas reprovaram o round 1 (`verification.md`, `screens.md`).

**Acceptance Criteria**:

1. The Audiograma SHALL draw the measured points filled with the raised surface colour, never black.
2. WHEN the text contains a character outside the Basic Multilingual Plane (an emoji) before a forbidden term THEN `findForbiddenTerms` SHALL return the term's exact position and excerpt in the original text.
3. The function `findForbiddenTerms` and the rendered-page scan SHALL report "Drª" (with the ordinal indicator) as "Dra.".
4. WHILE the font scale is 112.5% the system SHALL show no horizontal overflow at 320 px.
5. The Footer SHALL show "Teleconsulta para todo o MS" in the Atendimento column on desktop.
6. The Footer on a public page SHALL show the values read from `settings`, and the content of `content/site.ts` when the database fails.
7. The primary and outline Button SHALL accept an arrow "→" after the label, as the Home hero draws; the link variant SHALL always show it.
8. The `Destaque` badge SHALL render "Em destaque" as a filled ouro pill with grafite text, as the featured card of the capture draws.
9. On desktop the Footer SHALL show Navegação with A clínica, Serviços, Blog and Dúvidas, in this order; Atendimento with WhatsApp, e-mail, address and teleconsulta; Redes with Instagram, Fixo and "Representante oficial Beltone" in its own element. Below 768 px the Footer SHALL show the logo, WhatsApp, e-mail, "@lucianacdelmondes", the Beltone line and one legal line ending in "· Política de privacidade" without "©".
10. The `CardQueixa` SHALL show a number and a sentence, in light and dark tones; the dark tone MAY end in an arrow link. Below 768 px it SHALL put the number on the sentence's line.
11. The `CardServico` SHALL show a number, a title, a text and an arrow, the featured one with the `Destaque` badge and an arrow link; the compact form SHALL show only the title and an ouro arrow on one line.
12. No component SHALL set the ouro text colour directly; text in the accent colour SHALL follow the surface (ouro on dark, bronze on light).
13. Below 640 px the hero primary button SHALL read "Agende sua avaliação", on one centred line.

**Independent Test**: os componentes na página `/design-system`, comparados de novo com as capturas pelo sub-agente de telas (round 2).

---

### P1: Ajustes das telas do celular, round 2 ⭐ MVP

**Approved**: 2026-12-10 - user: "ok, corrija os 4 pontos do celular"

**User Story**: Como visitante no celular, quero a página igual à captura `home-mobile.png`.

**Why P1**: O sub-agente de telas, no round 2, achou 4 linhas que ainda diferem no celular (`screens.md`).

**Acceptance Criteria**:

1. Below 640 px the hero primary button SHALL show no arrow; from 640 px it SHALL show the arrow, as the desktop capture draws.
2. Below 768 px the dark `CardQueixa` SHALL hide its arrow link; from 768 px it SHALL show it.
3. Below 768 px the featured `CardServico` SHALL show only its short text ("Antes de tratar, entender."); from 768 px it SHALL show the full text.
4. Below 768 px the Audiograma SHALL draw only the curve, without the measured points; from 768 px it SHALL draw the points.

**Independent Test**: `/design-system` a 390 px comparada com `captures/home-mobile.png`; a 1440 px nada muda.

---

## Edge Cases

- IF `settings` cannot be read THEN the Footer SHALL render the values from `content/site.ts`.
- IF JavaScript is disabled THEN the Header links and the WhatsApp button SHALL still work as plain links.
- WHEN the viewport is 320 px wide THEN no component SHALL overflow horizontally.

---

## Requirement Traceability

| Requirement ID | Story | Phase | Status |
| --- | --- | --- | --- |
| DS-01 | P1: Tokens e tipografia da marca (Manual) | Tasks | Pending |
| DS-02 | P1: Componentes base das telas (RF-01, CFFa art. 36) | Tasks | Pending |
| DS-03 | P1: Componentes de conteúdo (VT-01) | Tasks | Pending |
| DS-04 | P1: Movimento com respeito ao usuário (RT-08) | Tasks | Pending |
| DS-05 | P1: Tamanho de fonte ajustável (RT-08) | Tasks | Pending |
| DS-06 | P1: Lista única de termos proibidos (VT-04, BL-05) | Tasks | Pending |
| DS-07 | P1: Ajustes da verificação, round 1 | Tasks | Pending |
| DS-08 | P1: Ajustes das telas do celular, round 2 | Tasks | Pending |

**Coverage:** 6 total, 0 mapped to tasks, 6 unmapped (tasks.md é escrito após a aprovação deste spec).

---

## Differences from the source

| Source shows | Product shows | Confirmed |
| --- | --- | --- |
| Header sem controle de fonte | Header com o botão "A+" | y - AD-018 |
| Logo como imagem (quebrada na captura) | Logotipo textual "PLENITUDE · CENTRO AUDITIVO" em Cinzel até a logo oficial chegar | y - AD-019 |
| Títulos em caixa mista, que a Cinzel mostra em versalete | Títulos em maiúsculas cheias (`text-transform: uppercase`, DS-01 AC 3) | y - AD-020 |
| Texto bronze `#8C6A2E` puro sobre off-white (4,48:1) | Texto de destaque da superfície clara com 10% de grafite, acima de 4,5:1 | y - AD-021 |
| Cartões de depoimento e de artigo do blog | Ainda não existem; entram nos épicos que trazem esse conteúdo (E2 depoimentos, E5 blog) | y - AD-022 |
| No celular, modelos numa fileira com rolagem lateral, só foto e nome | `CardModelo` completo empilhado; a fileira é arranjo da Home (E2) | y - AD-022 |
| Rodapé mobile sem o bloco Beltone | Linha "Representante oficial Beltone" mantida no mobile (DS-02 AC 10) | y - AD-022 |

## Sources

- ![home-desktop](captures/home-desktop.png) - binding - Home em 1440 px: Header, hero, botões, faixa de queixas, cards claros e escuros, audiograma, cards de modelo, selo Beltone, Footer
- ![home-mobile](captures/home-mobile.png) - binding - Home em 390 px: Header mobile, botões e cards empilhados, Footer
- `docs/PRD.md`, seção Identidade visual: paleta, fontes, regra 70/20/10, ouro nunca como texto sobre off-white.
- `docs/prompt-claude-code.md`, seções 3 e 6: animações, reduced motion, regras de marca e CFFa.

---

## Success Criteria

- [ ] As páginas de E2 são montadas sem CSS novo fora dos componentes.
- [ ] axe sem violação séria ou crítica na página `/design-system`.
