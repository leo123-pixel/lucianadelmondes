# E2d Foto da Luciana no herói do celular Specification

**Approved**: 2026-12-30 - user: "Aprovar e abrir o PR" (resposta a "Aprovar esta foto da Luciana no topo da Home no celular?")

## Problem Statement

Em 2026-12-30 o usuário escreveu: "vou te mandar o link do drive com as fotos da luciana, no mobile esta sem foto dela." No celular, o arco do herói da Home (`[data-hero-foto]`) mostra o aviso "[Foto do ensaio: fachada ou recepção da Plenitude]" no lugar de uma foto.

## Goals

- [ ] O arco do herói da Home no celular mostra uma foto real da Luciana, do ensaio enviado.

## Out of Scope

| Feature | Reason |
| --- | --- |
| Desktop da Home | O arco só existe abaixo de 768 px; o pedido é o celular |
| Avisos de foto dos serviços e da autoria do blog | Fora do pedido |
| Seção da fundadora da Home | Fica só com texto, decisão do usuário em 2026-12-21 (E2c) |

## Assumptions & Open Questions

| Assumption / decision | Chosen default | Rationale | Confirmed? |
| --- | --- | --- | --- |
| Foto | `RC2_2940-Editar.jpg` do ensaio, servida como o arquivo `luciana-sorrindo` (WebP) em `/img/fundadora/`, 800 × 1198, só redimensionada e convertida | Sorriso acolhedor, tons claros e dourados que combinam com a marca | y - aprovado com o spec |
| Recorte | `object-cover`, `object-position: 50% 15%`, no arco 350 : 380 que já existe | Rosto inteiro dentro do arco | y - aprovado com o spec |
| Texto alternativo | "Luciana Delmondes, fonoaudióloga e fundadora da Plenitude, sorrindo" | Descreve a cena sem promessa | y - aprovado com o spec |
| Carregamento | Imediato e com prioridade no celular; não é baixada a partir de 768 px | A foto está no começo da página no celular e não aparece no desktop | y - aprovado com o spec |

**Open questions:** none - all logged above.

## User Stories

### P1: Ver a Luciana no começo da Home no celular ⭐ MVP

**User Story**: Como paciente no celular, quero ver quem vai me atender logo no começo da página.

**Acceptance Criteria**:

1. WHEN a janela tem menos de 768 px de largura THEN o system SHALL mostrar no arco `[data-hero-foto]` da Home a imagem do arquivo `luciana-sorrindo`, com o texto alternativo combinado, e nenhum aviso "[Foto do ensaio: fachada" na página.
2. WHEN a janela tem 320 ou 390 px de largura THEN o system SHALL mostrar a foto cobrindo o arco inteiro, sem rolagem lateral.
3. WHEN a janela tem 768 px de largura ou mais THEN o system SHALL esconder o arco e não baixar o arquivo da foto.

**Independent Test**: Abrir `/` a 390 px e ver a foto no arco; abrir a 1440 px e ver a página como antes.

## Requirement Traceability

| ID | Story | Criteria |
| --- | --- | --- |
| FH-01 | P1 | C1 a C3 |
