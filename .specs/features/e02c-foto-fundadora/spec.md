# E2c Foto da fundadora Specification

**Approved**: 2026-12-21 - user: "Aprovar spec e tarefas" (resposta a "Aprova o spec e as 2 tarefas da foto da fundadora?")

## Problem Statement

Em 2026-12-21 o usuário enviou uma foto real da Luciana segurando um aparelho auditivo receptor no canal e pediu: "vamos colocar essa foto da Luciana na Home". Na pergunta "Onde a foto da Luciana segurando o aparelho entra na Home?" a resposta foi "Seção da fundadora". Hoje a seção da fundadora (PG-02 AC14) não tem foto: a coluna da esquerda mostra só o "24" e "Anos de experiência da fundadora".

Mudança do usuário em 2026-12-21, depois de ver a foto na Home, apontando o quadro de foto do topo de `/a-clinica`: "voce poderia colocar a foto dela nesse espaço acho que vai ficar melhor"; e, apontando a seção da fundadora da Home: "pode remover a foto daqui, deixa só o texto." A foto vai para o quadro da página A Clínica, e a seção da fundadora da Home volta a ser só texto, como antes desta mudança.

## Goals

- [ ] A foto ocupa o quadro do topo de `/a-clinica`, no lugar do aviso "[Foto: recepção da Plenitude ou Luciana em atendimento]".
- [ ] A seção da fundadora da Home fica só com o texto, como antes.

## Out of Scope

| Feature | Reason |
| --- | --- |
| Arco do herói no celular ("fachada ou recepção") | Fora do pedido |
| Logo ou selo Beltone junto da foto | Material Beltone só em área própria (CLAUDE.md) |

---

## Assumptions & Open Questions

| Assumption / decision | Chosen default | Rationale | Confirmed? |
| --- | --- | --- | --- |
| Arquivo | o arquivo `luciana-aparelho` (WebP), servido em `/img/fundadora/`, 800 × 1199 com transparência: a segunda versão enviada pelo usuário em 2026-12-21 ("estou mandando outra foto sem fundo"), com o fundo do canto superior esquerdo recortado; só redimensionada e convertida, sem corte, filtro nem retoque | Foto real da clínica, nada de banco de imagens (CLAUDE.md) | y - user, 2026-12-21 |
| Lugar da foto | O quadro do topo de `/a-clinica` (`data-clinica-foto`), com a forma da captura: proporção 624 : 780, cantos de cartão e o canto inferior direito em curva; a foto cobre o quadro inteiro e o aviso e o fio interno do placeholder saem. A seção da fundadora da Home volta ao que era antes (só texto). Isto substitui a foto na Home e a decisão anterior de tirar a moldura, que valia para a Home | 2026-12-21, user: "voce poderia colocar a foto dela nesse espaço acho que vai ficar melhor"; "pode remover a foto daqui, deixa só o texto." | y - user, 2026-12-21 |
| Arranjo no celular | O quadro fica no topo da página, antes do título, como já era o placeholder | A página já se arruma assim | y - aprovado com o spec |
| Recorte | `object-cover` com `object-position: 50% 40%` | A foto vertical cabe no quadro sem cortar o aparelho | y - aprovado com o spec |
| Texto alternativo | "Luciana Delmondes, fonoaudióloga, segurando um aparelho auditivo receptor no canal" | Descreve a cena sem promessa nem marca | y - aprovado com o spec |
| Carregamento | Sem `loading="lazy"`, com prioridade (`priority`), largura e altura declaradas: a foto está no topo da página | RT-04, LCP | y - consequência da mudança do usuário |
| Marca no aparelho | A palavra "microRIE" impressa no aparelho fica como está; não há logo Beltone visível na foto | Não alterar a foto | y - aprovado com o spec |

**Open questions:** none - all logged above.

---

## User Stories

### P1: Foto da fundadora na página A Clínica ⭐ MVP

**User Story**: Como familiar que decide, quero ver quem vai atender antes de marcar.

**Acceptance Criteria**:

1. The system SHALL mostrar no quadro `[data-clinica-foto]` de `/a-clinica` a imagem do arquivo `luciana-aparelho`, servido em `/img/fundadora/`, com o texto alternativo "Luciana Delmondes, fonoaudióloga, segurando um aparelho auditivo receptor no canal", e nenhum aviso "[Foto:" na página.
2. WHEN a janela tem 1440 ou 390 px de largura THEN o system SHALL mostrar a foto cobrindo o quadro inteiro, na proporção 624 : 780, sem rolagem lateral.
3. The system SHALL carregar a foto sem `loading="lazy"`, com largura e altura declaradas.
4. The system SHALL mostrar a seção da fundadora da Home sem foto, com o "24", "Anos de experiência da fundadora", a citação, a assinatura, a biografia e o botão "Conheça a clínica".

**Independent Test**: Abrir `/a-clinica` a 1440 e a 390 px e ver a foto no quadro do topo; abrir `/` e ver a seção da fundadora só com texto.

## Requirement Traceability

| ID | Story | Criteria |
| --- | --- | --- |
| FF-01 | P1 | C1 a C4 |
