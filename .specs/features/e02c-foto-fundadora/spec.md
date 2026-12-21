# E2c Foto da fundadora na Home Specification

**Approved**: 2026-12-21 - user: "Aprovar spec e tarefas" (resposta a "Aprova o spec e as 2 tarefas da foto da fundadora?")

## Problem Statement

Em 2026-12-21 o usuário enviou uma foto real da Luciana segurando um aparelho auditivo receptor no canal e pediu: "vamos colocar essa foto da Luciana na Home". Na pergunta "Onde a foto da Luciana segurando o aparelho entra na Home?" a resposta foi "Seção da fundadora". Hoje a seção da fundadora (PG-02 AC14) não tem foto: a coluna da esquerda mostra só o "24" e "Anos de experiência da fundadora".

## Goals

- [ ] A foto aparece na seção da fundadora da Home, no celular e no desktop.
- [ ] Nada se perde: o "24", a citação, a assinatura, a biografia e o botão "Conheça a clínica" continuam.

## Out of Scope

| Feature | Reason |
| --- | --- |
| Arco do herói no celular ("fachada ou recepção") | O usuário escolheu só a seção da fundadora |
| Foto da página A clínica | Fora do pedido; o placeholder continua |
| Logo ou selo Beltone junto da foto | Material Beltone só em área própria (CLAUDE.md) |

---

## Assumptions & Open Questions

| Assumption / decision | Chosen default | Rationale | Confirmed? |
| --- | --- | --- | --- |
| Arquivo | o arquivo `luciana-aparelho` (WebP), servido em `/img/fundadora/`, 800 × 1199 com transparência: a segunda versão enviada pelo usuário em 2026-12-21 ("estou mandando outra foto sem fundo"), com o fundo do canto superior esquerdo recortado; só redimensionada e convertida, sem corte, filtro nem retoque | Foto real da clínica, nada de banco de imagens (CLAUDE.md) | y - user, 2026-12-21 |
| Arranjo no desktop (≥ 768 px) | Coluna da esquerda: a foto sem moldura, sem borda e sem cantos arredondados, com as bordas se dissolvendo no fundo grafite da seção (máscara em degradê), e o "24" e "Anos de experiência da fundadora" logo abaixo, em tamanho menor (6 rem); coluna da direita igual a hoje | 2026-12-21, user: "remove essa moldura arredondada, deixa mais natural, a foto precisa incorporar o projeto nao pode ficar deslocado do projeto" (substitui a moldura em arco aprovada antes) | y - user, 2026-12-21 |
| Arranjo no celular | Foto primeiro (largura total, até 22 rem, centrada), depois o "24", depois a citação e o resto | Mesma ordem do desktop | y - aprovado com o spec |
| Recorte | `object-cover` com o foco no aparelho e no rosto (`object-position: 50% 40%`), proporção 4 : 5 | A foto vertical cabe no arco sem cortar o aparelho | y - aprovado com o spec |
| Texto alternativo | "Luciana Delmondes, fonoaudióloga, segurando um aparelho auditivo receptor no canal" | Descreve a cena sem promessa nem marca | y - aprovado com o spec |
| Carregamento | `loading="lazy"` (a seção está abaixo da dobra), largura e altura declaradas para não deslocar a página | RT-04, LCP | y - aprovado com o spec |
| Marca no aparelho | A palavra "microRIE" impressa no aparelho fica como está; não há logo Beltone visível na foto | Não alterar a foto | y - aprovado com o spec |

**Open questions:** none - all logged above.

---

## User Stories

### P1: Foto da fundadora na Home ⭐ MVP

**User Story**: Como familiar que decide, quero ver quem vai atender antes de marcar.

**Acceptance Criteria**:

1. The system SHALL mostrar na seção `[data-home-section='fundadora']` da Home a imagem do arquivo `luciana-aparelho`, servido em `/img/fundadora/`, sem moldura, borda nem cantos arredondados, com o texto alternativo "Luciana Delmondes, fonoaudióloga, segurando um aparelho auditivo receptor no canal".
2. WHEN a janela tem 768 px de largura ou mais THEN o system SHALL mostrar a foto na coluna da esquerda, acima do "24", e a citação na coluna da direita.
3. WHEN a janela tem menos de 768 px de largura THEN o system SHALL mostrar a foto antes do "24" e da citação, sem rolagem lateral.
4. The system SHALL continuar mostrando o "24", "Anos de experiência da fundadora", a citação, a assinatura, a biografia e o botão "Conheça a clínica".
5. The system SHALL carregar a foto com largura e altura declaradas e `loading="lazy"`.

**Independent Test**: Abrir `/` a 1440 e a 390 px, rolar até a fundadora e ver a foto sem moldura, fundida ao fundo, com o texto alternativo acima, e os textos de hoje.

## Requirement Traceability

| ID | Story | Criteria |
| --- | --- | --- |
| FF-01 | P1 | C1 a C5 |
