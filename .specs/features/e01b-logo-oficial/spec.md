# E1b Logo oficial Specification

**Approved**: 2026-12-16 - user: "Aprovar o spec" (resposta a "Aprova a spec da troca da logo?")

## Problem Statement

O site mostra um logotipo provisório feito de texto (AD-019) porque a logo oficial não tinha chegado. Em 2026-12-16 o usuário enviou a logo original, e o fundo preto dela foi recortado para transparente (AD-038). Esta mudança põe a logo oficial no cabeçalho, no rodapé e no topo das landings.

## Goals

- [ ] A logo oficial aparece no lugar do logotipo textual nas três posições do site, nos tamanhos de AD-039.
- [ ] Nenhuma perda de acessibilidade: o nome anunciado e os alvos de 44 px continuam.

## Out of Scope

| Feature | Reason |
| --- | --- |
| Logo nos e-mails | AD-039 (3): continuam com o logotipo textual até o lançamento (E14) |
| Ícone da aba e imagem de compartilhamento | AD-039 (3): ficam para o E13 |
| Logo sobre fundo claro | AD-038: a logo só funciona em superfície escura; as três posições são escuras |
| Refazer as fotos das telas de épicos anteriores | As capturas desses épicos já aprovam a diferença do logotipo (AD-019); a logo oficial é a fonte que vale aqui |

---

## Assumptions & Open Questions

| Assumption / decision | Chosen default | Rationale | Confirmed? |
| --- | --- | --- | --- |
| Arquivo da logo | `logo-plenitude` em `public/brand/` (PNG 946 × 345), o original com só o fundo recortado | AD-038 | y - AD-038 |
| Tamanho no cabeçalho e nas landings | 56 px de altura a partir de 1024 px de largura; 44 px abaixo | Abaixo disso "CENTRO AUDITIVO" fica ilegível | y - AD-039 |
| Tamanho no rodapé | 72 px de altura | Mais espaço no rodapé | y - AD-039 |
| E-mails, ícone da aba e imagem de compartilhamento | Fora desta mudança | Imagem em e-mail precisa de endereço público | y - AD-039 |
| Texto para leitor de tela | Imagem "Plenitude Centro Auditivo"; link "Plenitude Centro Auditivo, início" | O nome do link já é esse hoje | y - AD-039 |
| Proporção | A largura segue a altura na proporção do arquivo (946 : 345), sem esticar | Logo oficial sem alteração (CLAUDE.md) | y (regra do projeto) |

**Open questions:** none - all resolved or logged above.

---

## User Stories

### P1: Logo oficial no site ⭐ MVP

**User Story**: Como visitante, quero ver a logo da clínica no topo e no rodapé de cada página para reconhecer a marca.

**Why P1**: É a identidade da clínica; o logotipo textual era provisório.

**Acceptance Criteria**:

1. The system SHALL mostrar a imagem oficial da logo (o arquivo `logo-plenitude`, servido em `/brand/`) com o texto alternativo "Plenitude Centro Auditivo" no cabeçalho do site, no rodapé do site e no topo das landings, e nenhum logotipo textual nessas posições.
2. WHEN a janela tem 1024 px de largura ou mais THEN o system SHALL mostrar a logo do cabeçalho do site e do topo das landings com 56 px de altura.
3. WHEN a janela tem menos de 1024 px de largura THEN o system SHALL mostrar a logo do cabeçalho do site e do topo das landings com 44 px de altura.
4. The system SHALL mostrar a logo do rodapé do site com 72 px de altura.
5. The system SHALL manter a largura da logo na proporção do arquivo (946 : 345), com diferença de no máximo 1 px.
6. WHEN a logo está no cabeçalho ou no rodapé do site THEN o system SHALL fazer dela um link para `/` com o nome "Plenitude Centro Auditivo, início" e alvo de pelo menos 44 × 44 px.
7. WHEN a logo está no topo de uma landing THEN o system SHALL mostrá-la sem link (PG-11 AC 3).

**Independent Test**: Abrir `/`, `/blog` e uma landing a 1440 e a 390 px e ver a logo nas posições e alturas acima; o leitor de tela anuncia "Plenitude Centro Auditivo, início".

---

## Edge Cases

- IF o arquivo da logo não carregar THEN o system SHALL mostrar o texto alternativo "Plenitude Centro Auditivo" (comportamento do `<img>`, coberto pelo AC 1).

---

## Requirement Traceability

| Requirement ID | Story | Phase | Status |
| --- | --- | --- | --- |
| LG-01 | P1: Logo oficial no site | Fases 1 e 2 | Verified |

**Coverage:** 1 total, 1 mapped to tasks (T1 a T3), 0 unmapped; verificado em 2026-12-16.

---

## Sources

- A logo original enviada pelo usuário em 2026-12-16, guardada em `docs/brand/` (arquivo de marca, não captura de tela: esta mudança não tem captura)
- O mesmo desenho com o fundo recortado, em `public/brand/` (AD-038)
- `.specs/STATE.md` AD-019, AD-038 e AD-039 - o logotipo provisório, o recorte e as 4 regras da troca

---

## Success Criteria

- [ ] A logo oficial aparece nas três posições, nas alturas de AD-039, sem caixa de fundo visível.
- [ ] O e2e de acessibilidade (axe) continua sem violação nas páginas do site.
