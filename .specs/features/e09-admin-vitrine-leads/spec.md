# E9 Admin: vitrine e leads (mínimo da Etapa 1) Specification

**Approved**: 2026-12-22 - user: "Pode aprop" e "Aprovar" (resposta a "Você aprova a especificação do E9, com fotos de até 4 MB?", recebida por outra sessão do usuário, com as palavras dele copiadas pelo servidor)

## Problem Statement

A vitrine Beltone (E3) e os leads (E6) já funcionam no site, mas a clínica não tem onde mexer: incluir um modelo, trocar uma foto ou ver quem pediu contato exige abrir o banco. As páginas `/admin/vitrine` e `/admin/leads` do painel (E7) só têm o título.

## Goals

- [ ] A Luciana cadastra e edita um modelo com fotos descritas, e mostra ou oculta o modelo no site, sem depender da Onbind.
- [ ] Nenhum termo proibido pelo CFFa entra no catálogo pelo painel.
- [ ] A clínica vê quem pediu contato, de onde veio e por qual modelo, e responde pelo WhatsApp.

## Out of Scope

| Feature | Reason |
| --- | --- |
| Mudar a ordem dos modelos e marcar destaques (resto do E9-04) | Etapa 2 (AD-048, 3); a lista mostra o destaque gravado |
| Cadastrar ou editar apps e acessórios (E9-05) | Etapa 2; o formulário do modelo só marca os apps que já existem |
| Mudar o status do lead, notas e "Exportar leads (CSV)" (E9-06) | Etapa 2 (AD-048, 8) |
| Apagar modelo | AD-048, 6: modelos só são ocultados |
| Mudar o endereço da página do modelo | AD-048, 6 |
| Título e descrição para o Google (`seo_title`, `seo_description`) no formulário | Seguem automáticos a partir do nome e do resumo (E13) |
| Mudar a ordem das fotos | Etapa 2; a foto nova entra no fim |
| Conta da recepção | Etapa 2 (AD-043, 1); as permissões dela já valem aqui |

---

## Assumptions & Open Questions

| Assumption / decision | Chosen default | Rationale | Confirmed? |
| --- | --- | --- | --- |
| Telas | `/admin/vitrine` e `/admin/leads` separadas, cada uma com o cartão da captura | AD-048, 1 | y - AD-048 |
| Mostrar e ocultar | Entram na Etapa 1; o modelo novo nasce oculto e entra no fim da ordem | AD-048, 3 | y - AD-048 |
| Tamanho da foto | Até 4 MB, no lugar dos 5 MB da AD-048 | A Vercel recusa envios acima de 4,5 MB; com 5 MB, parte das fotos falharia só em produção | y - aprovação da spec |
| Apps compatíveis | Caixas de seleção com os apps já cadastrados | VT-01 lista "apps compatíveis" no cadastro; sem isso, a ficha do modelo novo mostraria o marcador "[conforme ficha Beltone]" | y - aprovação da spec |
| Fotos em separado | Primeiro salva o modelo, depois envia as fotos na página dele, uma por vez | Uma foto recusada não perde o texto; funciona sem JavaScript | y - aprovação da spec |
| Permissões | Só o admin escreve; a recepção vê | AD-016; AD-048, 7; políticas da migração 0014 | y - AD-048 |
| Origem do lead | O `utm_source` quando houver ("Instagram", "Google", "Facebook"; outro valor aparece como está gravado); sem ele, a página: "Vitrine", "Página do modelo", "Landing aparelhos" ou "Site" | Captura 14 mostra "Instagram", "Google" e "Landing aparelhos"; `LEAD_SOURCES` | y - aprovação da spec |
| "Novos esta semana" | Leads recebidos de segunda-feira, 00:00 em America/Campo_Grande, até agora, com qualquer status | A captura não define a conta | y - aprovação da spec |
| WhatsApp do lead | Mascarado como na captura, "(67) 9····-1234", com os 4 últimos dígitos à mostra | AD-048, 8; captura 14 | y - AD-048 |
| Material Beltone | O painel não altera cor nem recorta a foto; só reduz fotos grandes para o site | CLAUDE.md, Marca | y - aprovação da spec |
| Textos novos | As frases entre aspas que a captura não traz são propostas para a Luciana revisar | Padrão dos E5 a E8 (AD-024) | y - aprovação da spec |

**Open questions:** none.

### Dimensions

| Dimension | Where |
| --- | --- |
| Input validation & bounds | VL-02 AC 5 a 7; VL-03 AC 3 a 5 |
| Failure / partial-failure states | Edge Cases; VL-03 AC 6 |
| Idempotency / duplicate handling | Edge Cases (envio repetido); VL-02 AC 7 |
| Auth boundaries & rate limits | VL-01 AC 6; VL-02 AC 10; VL-04 AC 8; rate limit N/A because só a equipe com login acessa |
| Concurrency / ordering | VL-02 AC 9 |
| Data lifecycle / expiry | VL-03 AC 8; prazo de guarda dos leads N/A because é da política de privacidade, não desta tela |
| Observability | VL-02 AC 11 |
| External-dependency failure | VL-03 AC 6; Edge Cases (banco) |
| State-transition integrity | VL-02 AC 12 a 15 |

---

## User Stories

### P1: Lista de modelos ⭐ MVP

**User Story**: Como fonoaudióloga, quero ver os modelos da vitrine e quais aparecem no site, para saber o que o paciente está vendo.

**Why P1**: É a entrada do cadastro (E9-01).

**Acceptance Criteria**:

1. WHEN a equipe abre `/admin/vitrine` THEN the system SHALL mostrar o cartão "Modelos na vitrine" de `.specs/features/e09-admin-vitrine-leads/captures/admin-vitrine-e-leads.png`, com o botão "+ Novo modelo" no topo.
2. The system SHALL listar todos os modelos, ativos e ocultos, na ordem do catálogo e depois por nome, com a primeira foto, o nome, o rótulo, "Ativo" ou "Oculto", "Destaque" quando houver e "Editar".
3. WHERE o modelo não tem foto the system SHALL mostrar um quadro vazio com o texto acessível "Sem foto".
4. WHEN a equipe usa "Editar" THEN the system SHALL abrir a página de edição daquele modelo.
5. WHEN não há nenhum modelo THEN the system SHALL mostrar "Nenhum modelo cadastrado."
6. WHILE a pessoa logada não é admin the system SHALL mostrar a lista sem "+ Novo modelo" e sem "Editar".
7. WHILE a janela tem menos de 1024 px the system SHALL mostrar cada modelo com todos os dados do AC 2, sem rolagem lateral a partir de 360 px.

**Independent Test**: Abrir `/admin/vitrine` com o catálogo do seed e conferir os 8 modelos, o status e o destaque de cada um.

---

### P1: Cadastrar, editar, mostrar e ocultar ⭐ MVP

**User Story**: Como fonoaudióloga, quero incluir um modelo, corrigir os textos e escolher se ele aparece no site.

**Why P1**: É o aceite do E9-01 e do E9-02.

**Acceptance Criteria**:

1. WHEN o admin usa "+ Novo modelo" THEN the system SHALL abrir um formulário com "Nome", "Rótulo", "Resumo", "Descrição", "Para quem é indicado", "Nível de tecnologia", "Grau de perda", "Estilos", "Recursos", "Cores", "Recarregável", "Conexão", "Discreto" e "Apps compatíveis", sem nenhum campo de preço.
2. WHEN o admin salva um modelo novo válido THEN the system SHALL gravar o modelo oculto e no fim da ordem, abrir a página de edição dele e mostrar "Modelo salvo. Agora envie as fotos."
3. WHEN o admin salva uma edição válida THEN the system SHALL gravar os campos e os apps marcados numa só operação e mostrar "Modelo salvo."
4. WHEN um modelo ativo é editado THEN the system SHALL mostrar os dados novos na vitrine e na página do modelo na próxima visita.
5. IF "Nome" ou "Resumo" está vazio THEN the system SHALL não salvar nada, manter o que foi digitado e mostrar "Preencha este campo." junto do campo.
6. IF um texto passa do limite (nome 80, rótulo 30, resumo 200, descrição 2000, indicação 200 e nível de tecnologia 60 caracteres; recursos e cores com até 12 linhas de 160 caracteres) THEN the system SHALL não salvar nada e mostrar o limite junto do campo.
7. IF o nome gera um endereço que já existe (outro modelo ou a página "apps-e-acessorios") THEN the system SHALL não salvar o modelo novo e mostrar "Já existe um modelo com este nome."
8. IF qualquer campo de texto tem um termo de `src/lib/compliance/forbidden-terms.ts` THEN the system SHALL não salvar nada, manter o que foi digitado e mostrar junto do campo o trecho com o termo destacado e a frase "Este termo não pode aparecer no site. Troque para salvar."
9. IF o modelo foi salvo em outra janela depois que o formulário abriu THEN the system SHALL não salvar e mostrar "Este modelo mudou enquanto você editava. Recarregue a página para ver a versão atual."
10. IF quem envia não é admin THEN the system SHALL não gravar nada, nem pelo painel nem por chamada direta ao banco com a conta da recepção.
11. WHEN um modelo é criado ou alterado THEN the system SHALL registrar no `audit_log` quem fez e a mudança.
12. WHEN o admin usa "Mostrar no site" num modelo oculto com pelo menos uma foto THEN the system SHALL ativar o modelo, mostrar "O modelo já aparece no site." e exibir o modelo na vitrine na próxima visita.
13. IF o admin usa "Mostrar no site" num modelo sem foto THEN the system SHALL manter o modelo oculto e mostrar "Envie pelo menos uma foto para mostrar o modelo no site."
14. WHEN o admin usa "Ocultar do site" THEN the system SHALL ocultar o modelo, mostrar "O modelo não aparece mais no site.", tirar o modelo da vitrine e da Home e responder 404 no endereço dele.
15. WHILE um modelo em destaque está oculto the system SHALL manter o destaque gravado, para ele voltar à Home quando for mostrado de novo.
16. WHEN o nome de um modelo muda THEN the system SHALL manter o endereço da página dele.

**Independent Test**: Criar um modelo, tentar salvar "Teste grátis" no resumo e ver o termo destacado, corrigir, enviar uma foto, mostrar no site e abrir a página pública; ocultar e ver o 404.

---

### P1: Fotos do modelo ⭐ MVP

**User Story**: Como fonoaudióloga, quero enviar as fotos autorizadas do modelo com uma descrição, para quem usa leitor de tela também entender.

**Why P1**: "Foto sem alt não salva" (E9-01).

**Acceptance Criteria**:

1. WHEN o admin abre a página de edição THEN the system SHALL mostrar as fotos do modelo em ordem, cada uma com a descrição, "Salvar descrição" e "Remover", e o formulário "Enviar foto" com o arquivo e o campo "Descrição da foto".
2. WHEN o admin envia uma foto válida com descrição THEN the system SHALL gravar a foto no fim da lista, mostrar "Foto enviada." e exibir a foto na página pública do modelo ativo na próxima visita.
3. IF a descrição está vazia ou só tem espaços THEN the system SHALL não gravar a foto e mostrar "Descreva a foto para quem não pode ver."
4. IF a descrição passa de 160 caracteres ou tem um termo proibido THEN the system SHALL não gravar e mostrar junto do campo o limite ou o termo destacado.
5. IF o conteúdo do arquivo não é JPG, PNG ou WebP, ou o arquivo passa de 4 MB THEN the system SHALL não gravar e mostrar "Envie uma foto JPG, PNG ou WebP de até 4 MB."
6. IF o envio falha no meio THEN the system SHALL não deixar no modelo uma foto quebrada e mostrar "Não foi possível enviar a foto. Tente de novo."
7. WHEN o admin usa "Remover" THEN the system SHALL pedir confirmação com "Remover esta foto do modelo?" e os botões "Remover foto" e "Voltar".
8. WHEN o admin confirma "Remover foto" THEN the system SHALL tirar a foto do modelo, apagar o arquivo enviado pelo painel e mostrar "Foto removida."
9. IF a foto é a única de um modelo ativo THEN the system SHALL não remover e mostrar "Esta é a única foto do modelo no site. Envie outra foto ou oculte o modelo antes."
10. WHEN o admin salva uma descrição válida THEN the system SHALL gravar a descrição e mostrar "Descrição salva."
11. IF o modelo já tem 8 fotos THEN the system SHALL não gravar outra e mostrar "Use até 8 fotos por modelo."
12. The system SHALL retirar do arquivo publicado os dados de local e câmera.

**Independent Test**: Enviar uma foto sem descrição e ver a recusa; enviar com descrição e ver na página pública; tentar remover a única foto de um modelo ativo.

---

### P1: Lista de leads ⭐ MVP

**User Story**: Como fonoaudióloga, quero ver quem pediu contato pela vitrine para responder pelo WhatsApp.

**Why P1**: É o E9-03; hoje o lead só chega por e-mail.

**Acceptance Criteria**:

1. WHEN a equipe abre `/admin/leads` THEN the system SHALL mostrar o cartão "Leads de aparelho" de `.specs/features/e09-admin-vitrine-leads/captures/admin-vitrine-e-leads.png`, do lead mais novo ao mais antigo.
2. The system SHALL mostrar em cada lead o nome, o WhatsApp mascarado com o DDD, o primeiro dígito e os 4 últimos à mostra, o modelo, a origem, a data e a hora em America/Campo_Grande e o status ("Novo", "Em contato", "Avaliação agendada", "Adaptado" ou "Perdido").
3. WHERE o lead não tem modelo the system SHALL mostrar "Sem modelo".
4. The system SHALL mostrar no topo do cartão "<n> novos esta semana", ou "1 novo esta semana" quando for um só.
5. WHEN a equipe usa o botão "WhatsApp" de um lead THEN the system SHALL abrir `https://wa.me/<55 + número do lead>` em outra aba.
6. WHEN há mais de 50 leads THEN the system SHALL mostrar 50 por página com "Anteriores" e "Próximos".
7. WHEN não há nenhum lead THEN the system SHALL mostrar "Nenhum lead por enquanto."
8. IF quem pede não tem conta da equipe THEN the system SHALL não entregar nenhum lead, nem pela página nem por chamada direta ao banco.
9. WHILE a janela tem menos de 1024 px the system SHALL mostrar cada lead com todos os dados do AC 2, sem rolagem lateral a partir de 360 px.

**Independent Test**: Enviar um lead pela página de um modelo com `utm_source=instagram` e ver a linha com "Instagram", o modelo e a hora certa.

---

## Edge Cases

- IF o banco não responde ao abrir a vitrine ou os leads THEN the system SHALL mostrar "Não foi possível carregar. Tente de novo." no lugar da lista.
- IF o banco não responde ao salvar THEN the system SHALL não mudar nada, manter o que foi digitado e mostrar "Não foi possível salvar. Tente de novo."
- IF a sessão expira com um formulário aberto THEN the system SHALL não gravar e levar ao login com `?voltar=` (regra do E7).
- WHEN o admin envia o mesmo modelo novo duas vezes THEN the system SHALL gravar um modelo só.
- IF a página pedida passa da última THEN the system SHALL mostrar a última página com leads.
- IF o modelo da edição não existe THEN the system SHALL mostrar "Modelo não encontrado." e o link "Voltar para a vitrine".
- The system SHALL funcionar sem JavaScript nas listas, no formulário do modelo, em mostrar e ocultar e nas fotos.
- The system SHALL cumprir WCAG 2.1 AA em todas as páginas do E9, com texto de leitura de pelo menos 18 px e alvos de pelo menos 44 px.

---

## Requirement Traceability

| Requirement ID | Story | Phase | Status |
| --- | --- | --- | --- |
| VL-01 | P1: Lista de modelos | T7, T14, T17 | Verified |
| VL-02 | P1: Cadastrar, editar, mostrar e ocultar | T1, T2, T3, T8, T9, T10, T14, T17 | Verified |
| VL-03 | P1: Fotos do modelo | T1, T4, T5, T11, T12, T15, T17 | Verified |
| VL-04 | P1: Lista de leads | T6, T13, T16, T17 | Verified |

**Coverage:** 4 total, 4 mapped to tasks, 0 unmapped.

---

## Differences from the source

| Source says | This spec does | Why | Approved? |
| --- | --- | --- | --- |
| Captura 14: modelos e leads na mesma página, com o título "Aparelhos e leads" | Duas páginas, "Vitrine" e "Leads", cada uma com o seu título | O menu tem um item para cada | y (AD-048) |
| Captura 14: botão "Exportar leads (CSV)" | Sem o botão | E9-06 é da Etapa 2 | y (AD-048) |
| Captura 14: leads sem data nem botão de conversa | Coluna "Data" e botão "WhatsApp" | VT-05 pede a data; a resposta sai pelo WhatsApp | y (AD-048) |
| Captura 14: menu com Início, Blog, Depoimentos, Pacientes e Configurações | Só Agenda, Vitrine e Leads, com o desenho do E7 | AD-043, 5; AD-044 | y (AD-043) |
| Captura 14: selos verdes e azuis | Selos em ouro claro, bronze e cinza do Manual; o texto do selo diz o status | CLAUDE.md, Marca: só a paleta do Manual | y (CLAUDE.md) |
| Captura 14: aviso de 14 px no cartão | Texto de 18 px | CLAUDE.md, Técnico | y (AD-044) |

## Sources

- `docs/PRD.md` VT-01, VT-02, VT-04, VT-05
- `docs/plan/PLAN.md` E9-01, E9-02, E9-03
- `supabase/migrations/0002_catalogo.sql`, `0003_leads.sql`, `0010_storage_media.sql`, `0014_catalogo_equipe.sql`, `0015_audit_log.sql`
- `src/lib/compliance/forbidden-terms.ts`
- `.specs/STATE.md` AD-002, AD-003, AD-016, AD-027, AD-028, AD-043, AD-044, AD-045, AD-048
- ![admin-vitrine-e-leads](captures/admin-vitrine-e-leads.png) - binding - em 1440 px: o topo com "+ Novo modelo" e o cartão "Modelos na vitrine" (vitrine) e o cartão "Leads de aparelho" (leads)

---

## Success Criteria

- [ ] A Luciana põe um modelo novo no site, com foto, sem pedir ajuda.
- [ ] Nenhum texto salvo pelo painel tem termo proibido, e nenhuma foto fica sem descrição.
- [ ] Todo lead do site aparece no painel com origem e modelo.
