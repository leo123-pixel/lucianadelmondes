# Plano · Site Plenitude Centro Auditivo

**Status**: specs de E0 e E1 aprovados em 2026-12-09; tarefas de E0 e E1 aguardam aprovação. Nenhum código de produto foi escrito.
**Método**: skill `tlc-spec-driven` (vendorizada em `.claude/skills/tlc-spec-driven`).
**Fontes**: `docs/PRD.md`, `docs/design/telas.dc.html` (capturas em `docs/design/captures/`), `docs/prompt-claude-code.md`. Faltam `docs/brand/`, `docs/beltone/` e `docs/briefing/` (ver `QUESTIONS-AND-RISKS.md`).

Documentos deste plano:

| Arquivo | Conteúdo |
| --- | --- |
| `docs/plan/PLAN.md` | Épicos, backlog com estimativa e prioridade, ordem de entrega, definição de pronto |
| `docs/plan/DATA-MODEL.md` | Tabelas, colunas principais, relações e políticas RLS |
| `docs/plan/ROUTES.md` | Árvore de rotas do App Router |
| `docs/plan/QUESTIONS-AND-RISKS.md` | Perguntas para a Onbind e a cliente, riscos técnicos, pendências de conteúdo |
| `.specs/STATE.md` | Decisões de projeto (AD-NNN) e handoff |
| `.specs/features/<épico>/spec.md` | Especificação de cada épico, escrita quando o épico entra em execução |

## Como a skill organiza o trabalho

Cada épico vira uma feature em `.specs/features/`. O ciclo de cada feature é:

1. **Specify**: `spec.md` com requisitos em EARS, rastreados aos IDs do PRD. Para e pede aprovação.
2. **Design** (épicos grandes): `design.md` com componentes e interfaces.
3. **Tasks**: `tasks.md` com tarefas atômicas (um componente, uma função ou um endpoint cada), `Done when`, `Tests`, `Gate` e uma prova por critério. Para e pede aprovação.
4. **Execute**: uma tarefa por vez, gate verde, um commit por tarefa com o ID da tarefa.

O backlog abaixo é o nível de épico e tarefa. As subtarefas atômicas (T1, T2...) nascem no `tasks.md` de cada feature, depois que o `spec.md` dela é aprovado. Os specs de E0 e E1 estão aprovados; os `tasks.md` deles aguardam aprovação.

## Épicos e ordem de entrega

| Épico | Feature em `.specs/features/` | Etapa | Horas |
| --- | --- | --- | --- |
| E0 Fundação | `e00-fundacao` | 1 | 26 |
| E1 Design system | `e01-design-system` | 1 | 43 |
| E4 Modelo de dados | `e04-modelo-de-dados` | 1 | 32 |
| E2 Páginas institucionais | `e02-paginas-institucionais` | 1 | 59 |
| E3 Vitrine Beltone pública | `e03-vitrine-publica` | 1 | 48 |
| E5 Agendamento público | `e05-agendamento` | 1 | 39 |
| E6 Notificações | `e06-notificacoes` | 1 | 17,5 |
| E7 Admin: acesso (mínimo) | `e07-admin-acesso` | 1 | 14 |
| E8 Admin: agenda (mínimo) | `e08-admin-agenda` | 1 | 15 |
| E9 Admin: vitrine e leads (mínimo) | `e09-admin-vitrine-leads` | 1 | 13 |
| E11 Blog público | `e11-blog-publico` | 1 | 23 |
| E13 SEO, analytics e LGPD | `e13-seo-analytics-lgpd` | 1 | 31 |
| E14 Qualidade e lançamento | `e14-qualidade-lancamento` | 1 | 32 |
| E7 Admin: acesso (restante) | `e07-admin-acesso` | 2 | 14 |
| E8 Admin: agenda (restante) | `e08-admin-agenda` | 2 | 38 |
| E9 Admin: vitrine e leads (restante) | `e09-admin-vitrine-leads` | 2 | 11 |
| E10 Admin: blog | `e10-admin-blog` | 2 | 41 |
| E12 Admin: depoimentos | `e12-admin-depoimentos` | 2 | 6 |

**Etapa 1**: 392,5 h. **Etapa 2**: 110 h. **Total**: 502,5 h de desenvolvimento, sem contar revisões da cliente nem produção de conteúdo.

E4 entra logo depois de E1, antes das páginas, porque vitrine, agenda, blog e rodapé leem do banco. As páginas de E2 que não dependem do banco (A clínica, serviços, dúvidas, privacidade) podem ir antes da E4 se for preciso mostrar algo cedo à cliente.

Estimativas em horas de desenvolvimento, com testes. Prioridade em MoSCoW (Must, Should, Could), como no PRD.

## Backlog

### E0 Fundação (RT-01, RT-02, RT-10)

| ID | Tarefa | PRD | Depende de | h | Prior. | Aceite verificável |
| --- | --- | --- | --- | --- | --- | --- |
| E0-01 | App Next.js com App Router, TypeScript estrito, pnpm | RT-01 | - | 2 | Must | `pnpm build` passa; `tsconfig` com `strict: true` |
| E0-02 | ESLint e Prettier com scripts `lint`, `format:check`, `typecheck` | - | E0-01 | 2 | Must | Os três scripts saem com código 0 |
| E0-03 | Vitest, Testing Library e Playwright com scripts `test` e `test:e2e` | - | E0-01 | 3 | Must | Um teste de exemplo de cada tipo passa |
| E0-04 | Validação de variáveis de ambiente com zod e `.env.example` | RT-01 | E0-01 | 2 | Must | Sem uma variável obrigatória, o boot falha com o nome dela |
| E0-05 | Supabase local (CLI, `config.toml`, migrations, `supabase test db` com pgTAP) | RT-01, RT-10 | E0-01 | 3 | Must | `supabase start` e `supabase test db` passam localmente e na CI |
| E0-06 | Clientes Supabase (server, browser, service role só no servidor) e tipos gerados | RT-01 | E0-05 | 3 | Must | Importar o cliente service role num Client Component quebra o build |
| E0-07 | CI no GitHub Actions: lint, typecheck, unit, testes de banco, build, e2e | - | E0-02, E0-03, E0-05 | 4 | Must | PR com teste vermelho fica bloqueado |
| E0-08 | Projeto Supabase remoto e migrations aplicadas pela CI | RT-01 | E0-05, contas | 2 | Must | `supabase db push` roda no merge para `main` |
| E0-09 | Projeto Vercel, variáveis por ambiente e preview por PR | RT-01 | E0-07, contas | 2 | Must | Cada PR ganha URL de preview |
| E0-10 | Domínio www com HTTPS e apex redirecionando para www | RT-02 | E0-09, DNS | 1 | Must | `curl -I` no apex responde 308 para `https://www.` |
| E0-11 | Redirect 301 de `/avaliacao-auditiva` para `/lp/avaliacao-auditiva` | Mapa do site | E0-01 | 0,5 | Must | Teste e2e confirma status e destino |
| E0-12 | Backup diário confirmado e documentado | RT-10 | E0-08 | 0,5 | Must | Backup diário visível no painel Supabase e registrado no README |
| E0-13 | Resend com domínio verificado (SPF, DKIM, DMARC) | RT-02 | DNS | 1 | Must | Os três registros aparecem como verificados |

### E1 Design system (Manual, RT-08)

| ID | Tarefa | PRD | Depende de | h | Prior. | Aceite verificável |
| --- | --- | --- | --- | --- | --- | --- |
| E1-01 | Tokens de cor, espaço, raio e sombra no tema Tailwind | Manual | E0-01 | 3 | Must | Só as 7 cores do Manual existem no tema; teste compara os hex |
| E1-02 | Fontes via `next/font/google` e classes tipográficas | Manual | E1-01 | 2 | Must | Cinzel sempre com `uppercase` e peso 400; texto de leitura ≥ 18 px |
| E1-03 | Utilitários de animação (reveal por scroll com fallback, anéis de onda, orelha flutuando, faixa de queixas, desenho do audiograma) | Manual | E1-01 | 5 | Must | Com `prefers-reduced-motion` nenhuma animação roda; sem suporte a `view()` o conteúdo fica visível |
| E1-04 | Botão (primário, contorno, link com seta) | RT-08 | E1-02 | 2 | Must | Alvo ≥ 44 px; foco visível; contraste AA |
| E1-05 | Section (grafite ou off-white), Eyebrow e FioDourado | Manual | E1-02 | 2 | Must | Bate com `home-desktop.png` |
| E1-06 | Header com logo Plenitude, menu, CTA e menu mobile acessível | RF | E1-04 | 5 | Must | Menu mobile abre, fecha com Esc e prende o foco |
| E1-07 | Footer com CNPJ, responsável técnica, flags de CRFa e especialista, área Beltone separada | CFFa art. 36 | E1-05 | 4 | Must | Com as flags desligadas, nem CRFa nem "Especialista" aparecem |
| E1-08 | Botão flutuante de WhatsApp com mensagem por página | RF-01 | E1-04 | 2 | Must | Link `wa.me/5567991272015?text=` com a mensagem da página |
| E1-09 | Card (claro, escuro, destaque) | - | E1-05 | 2 | Must | Bate com as capturas |
| E1-10 | Audiograma em SVG com desenho animado e descrição acessível | - | E1-03 | 4 | Must | Leitor de tela lê o texto alternativo; sem animação com movimento reduzido |
| E1-11 | SeloBeltone em área própria (placeholder até a arte oficial) | Beltone | E1-05 | 1 | Must | Nunca renderiza dentro do mesmo bloco da logo Plenitude |
| E1-12 | CardModelo | VT-01 | E1-09, E1-11 | 2 | Must | Sem campo de preço na interface de props |
| E1-13 | Faixa de queixas em movimento | - | E1-03 | 2 | Should | Pausa no hover e no foco; parada com movimento reduzido |
| E1-14 | Controle de aumentar fonte | RT-08 | E1-06 | 2 | Must | Alterna 100% e 112,5% e guarda a escolha |
| E1-15 | Lista única de termos proibidos e função `findForbiddenTerms` | VT-04, BL-05 | E0-03 | 3 | Must | Testes cobrem cada termo, variações de caixa e acento, e a lista de exceções |
| E1-16 | Página `/design-system` só fora de produção | - | E1-04 a E1-14 | 2 | Should | Em produção responde 404 |

### E4 Modelo de dados (AG-08, VT-01, VT-05, RT-10)

Detalhes em `DATA-MODEL.md`.

| ID | Tarefa | PRD | Depende de | h | Prior. | Aceite verificável |
| --- | --- | --- | --- | --- | --- | --- |
| E4-01 | Enum de papéis, `profiles`, funções `is_staff()` e `is_admin()` | AD-05 | E0-05 | 3 | Must | pgTAP: anônimo recebe `false` nas duas funções |
| E4-02 | `settings` e `audit_log` | RT-10 | E4-01 | 3 | Must | Recepção não altera `settings` (pgTAP) |
| E4-03 | `categories`, `tags`, `posts`, `post_tags`, `media` e bucket público | BL | E4-01 | 4 | Must | Anônimo só lê post publicado com `published_at <= now()` |
| E4-04 | `hearing_aid_models`, `hearing_aid_media`, `apps_accessories`, `model_apps` | VT-01 | E4-01 | 4 | Must | Nenhuma coluna de preço; anônimo só lê modelo ativo |
| E4-05 | `leads` | VT-05 | E4-01 | 2 | Must | Anônimo não lê nem insere direto |
| E4-06 | `appointment_types`, `availability_rules`, `blocks` | AG-01 a AG-03 | E4-01 | 3 | Must | Recepção lê, só admin edita regras |
| E4-07 | `patients`, `appointments` com constraint de exclusão, `booking_tokens` | AG-07, AG-08 | E4-06 | 4 | Must | Dois agendamentos sobrepostos no mesmo intervalo falham no banco |
| E4-08 | `testimonials` com autorização obrigatória | AD-04 | E4-01 | 1 | Must | Insert sem `authorization_on_file = true` falha |
| E4-09 | Testes RLS completos (anônimo, recepção, admin) | RT-10 | E4-02 a E4-08 | 6 | Must | Matriz de permissões de `DATA-MODEL.md` coberta linha a linha |
| E4-10 | Seed: categorias, tipos de atendimento, 8 modelos com placeholders | - | E4-09 | 2 | Must | `supabase db reset` deixa o site navegável |

### E2 Páginas institucionais (RF-01, RF-05, RF-06, RF-09, RF-12)

| ID | Tarefa | PRD | Depende de | h | Prior. | Aceite verificável |
| --- | --- | --- | --- | --- | --- | --- |
| E2-01 | `content/site.ts` e leitura de `settings` com fallback | AD-006 | E4-02 | 2 | Must | Rodapé e schema leem a mesma fonte |
| E2-02 | Layouts `(site)` e `(landing)`, `not-found` | - | E1-06, E1-07 | 2 | Must | Landing renderiza sem menu; 404 com CTA |
| E2-03 | Home com todas as seções da captura | RF-01, RF-05, RF-06 | E2-02, E3-01, E11-01 | 10 | Must | Bate com `home-desktop.png` e `home-mobile.png` |
| E2-04 | A clínica | - | E2-02 | 5 | Must | Bate com `a-clinica.png`; primeira pessoa só na seção da fundadora |
| E2-05 | Serviço: Avaliação auditiva | - | E2-02 | 5 | Must | Bate com `servico-avaliacao-auditiva.png` |
| E2-06 | Serviço: Adaptação de aparelho auditivo | - | E2-02 | 4 | Must | Link para a vitrine presente |
| E2-07 | Serviço: Manutenção e acompanhamento | - | E2-02 | 3 | Should | Cita ajuste remoto pelo app Beltone |
| E2-08 | Serviço: Tampões personalizados | - | E2-02 | 3 | Should | Os quatro usos do PRD aparecem |
| E2-09 | Índice `/servicos` | - | E2-05 a E2-08 | 2 | Should | Lista os quatro serviços |
| E2-10 | Dúvidas (10 a 14 perguntas, acordeão acessível) | RT-06 | E2-02 | 4 | Must | Acordeão operável por teclado; conteúdo vem de `content/faq.ts` |
| E2-11 | Contato com mapa sob demanda, "Como chegar", horário e agendamento | RF-05, RF-09, RF-12 | E5-03 | 5 | Must | Mapa só carrega após clique; telefones com `tel:` |
| E2-12 | Landing de avaliação (sem menu, CTA único, agendamento embutido) | RF-02 | E5-03 | 6 | Must | Bate com `landing-de-anuncios-sem-menu.png` |
| E2-13 | Política de privacidade | LGPD | E2-02 | 3 | Must | Cobre cookies, formulários, exclusão a pedido |
| E2-14 | Telefones clicáveis com evento | RF-12 | E13-08 | 1 | Must | Clique dispara `phone_click` |
| E2-15 | Página da fundadora dentro de A clínica com dados de `settings` | - | E2-04 | 4 | Must | Sem "Dra." em nenhuma rota (teste) |

### E3 Vitrine Beltone pública (RF-10, RF-11, VT-01 a VT-03)

| ID | Tarefa | PRD | Depende de | h | Prior. | Aceite verificável |
| --- | --- | --- | --- | --- | --- | --- |
| E3-01 | Acesso a dados: modelos ativos ordenados, destaques, por slug | VT-01, VT-02 | E4-04 | 3 | Must | Teste de integração com seed |
| E3-02 | `/aparelhos-auditivos` com filtros no servidor | VT-01 | E3-01 | 8 | Must | Bate com `aparelhos-auditivos-beltone-vitrine.png`; filtro testado |
| E3-03 | `/aparelhos-auditivos/[modelo]` com aviso obrigatório | VT-01 | E3-01 | 8 | Must | Bate com `pagina-do-modelo.png`; aviso presente em todo modelo |
| E3-04 | CTA "Quero conhecer este aparelho" no WhatsApp com o nome do modelo | RF-01, RF-10 | E3-03 | 2 | Must | Texto do link contém o nome do modelo |
| E3-05 | Formulário de lead (Server Action, honeypot, rate limit, aceite) | RF-10, VT-05 | E4-05, E5-08 | 6 | Must | Lead salvo com modelo e UTM; sem aceite, recusa |
| E3-06 | `/aparelhos-auditivos/apps-e-acessorios` | VT-03 | E4-04 | 4 | Should | HearMax, Tinnitus Calmer, HearPlus e acessórios |
| E3-07 | `/lp/aparelhos-auditivos` com 3 destaques | - | E3-01 | 5 | Must | Sem menu; mostra exatamente os destaques marcados |
| E3-08 | Comparador de até 3 modelos | RF-11 | E3-02 | 6 | Could | Quarto modelo não entra; sem preço |
| E3-09 | Página de modelo com agendamento levando o modelo | RF-02 | E5-05 | 2 | Must | `?modelo=` chega ao agendamento salvo |
| E3-10 | Imagens Beltone otimizadas (AVIF/WebP, tamanhos) | RT-04 | E3-03 | 4 | Must | Lighthouse sem alerta de imagem |

### E5 Agendamento público (RF-02, AG-01 a AG-07)

| ID | Tarefa | PRD | Depende de | h | Prior. | Aceite verificável |
| --- | --- | --- | --- | --- | --- | --- |
| E5-01 | Motor de slots: regras menos bloqueios, agendamentos e ocupado externo, em America/Campo_Grande | AG-02, AG-03 | E4-07 | 8 | Must | Testes unitários para intervalo, antecedência, bloqueio e virada de dia |
| E5-02 | Função de servidor `getAvailableSlots` | AG-02 | E5-01 | 3 | Must | Não expõe nome nem dado de outro paciente |
| E5-03 | Fluxo de 5 passos | RF-02 | E5-02, E1 | 10 | Must | Bate com `agendamento-fluxo-do-paciente.png`; navegável por teclado |
| E5-04 | Server Action de agendamento com validação, honeypot, rate limit e aceite | AG-07 | E5-03, E5-08 | 5 | Must | Horário tomado entre a escolha e o envio devolve mensagem e novos horários |
| E5-05 | Modelo de interesse vindo da vitrine | PRD | E5-04 | 1 | Must | `appointments.interest_model_id` preenchido |
| E5-06 | Tokens assinados de reagendar e cancelar, com expiração | AG-07 | E4-07 | 3 | Must | Token alterado ou vencido é recusado |
| E5-07 | Páginas de reagendar e cancelar | AG-07 | E5-06 | 6 | Must | Respeita o prazo mínimo de reagendamento |
| E5-08 | Rate limit e honeypot compartilhados (login, agendamento, lead) | RT-10 | E4-01 | 3 | Must | Acima do limite responde erro amigável; teste de integração |

### E6 Notificações (AG-06, RF-03, RF-10)

| ID | Tarefa | PRD | Depende de | h | Prior. | Aceite verificável |
| --- | --- | --- | --- | --- | --- | --- |
| E6-01 | Envio via Resend e templates com a marca | AG-06 | E0-13 | 4 | Must | Template renderiza em teste de snapshot de texto |
| E6-02 | Gerador de `.ics` | AG-06 | - | 2 | Must | Arquivo válido com horário em UTC e local correto |
| E6-03 | E-mail de confirmação (endereço, mapa, `.ics`, reagendar, cancelar) | AG-06 | E6-01, E6-02, E5-06 | 3 | Must | Links assinados no corpo |
| E6-04 | E-mail de reagendamento | AG-06 | E6-03 | 1,5 | Must | Novo `.ics` anexado |
| E6-05 | E-mail de cancelamento | AG-06 | E6-03 | 1 | Must | Enviado uma vez |
| E6-06 | Aviso de novo agendamento para a clínica | AG-06 | E6-01 | 1 | Must | Vai para o e-mail de `settings` |
| E6-07 | Aviso de novo lead | RF-10 | E6-01, E3-05 | 1 | Must | Contém modelo e origem |
| E6-08 | Cron de lembrete 24 h, idempotente | RF-03 | E6-03 | 4 | Should | Rodar duas vezes não envia dois lembretes |

### E7 Admin: acesso e painel (AD-01, AD-02, AD-05)

| ID | Tarefa | PRD | Depende de | h | Prior. | Etapa | Aceite verificável |
| --- | --- | --- | --- | --- | --- | --- | --- |
| E7-01 | Login com e-mail e senha e rate limit | AD-01 | E4-01, E5-08 | 4 | Must | 1 | Sexta tentativa errada em 15 min é bloqueada |
| E7-02 | Recuperação de senha | AD-01 | E7-01 | 3 | Must | 1 | Link de redefinição expira |
| E7-03 | Proteção de `/admin` no middleware e noindex | RT-10 | E7-01 | 2 | Must | 1 | Anônimo é redirecionado; cabeçalho `X-Robots-Tag: noindex` |
| E7-04 | Layout admin com sidebar responsiva | AD-02 | E7-03 | 4 | Must | 1 | Usável em 390 px |
| E7-05 | Expiração de sessão | AD-01 | E7-01 | 1 | Must | 1 | Sessão inativa expira no prazo configurado |
| E7-06 | Painel inicial (hoje, semana, leads, artigos) | AD-02 | E7-04 | 6 | Must | 2 | Bate com `admin-painel.png` |
| E7-07 | Usuários e papéis (convidar recepção) | AD-05 | E7-04 | 4 | Should | 2 | Recepção não vê Blog nem Configurações |
| E7-08 | 2FA opcional (TOTP) | AD-01 | E7-01 | 4 | Must | 2 | Com 2FA ativo, login pede o código |

**Operação: criar a conta de admin (AD-043, 1).** O cadastro público do Supabase Auth fica desligado; a conta da clínica nasce por comando, rodado pelo responsável técnico:

```bash
pnpm admin:criar --nome "<nome>" --email "<e-mail>"
```

O comando lê `NEXT_PUBLIC_SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY` e `NEXT_PUBLIC_SITE_URL` do ambiente (ou do `.env.local`, sem sobrepor o que já está no ambiente), convida o e-mail pelo Supabase Auth e cria a linha `profiles` com papel `admin`. A pessoa recebe o e-mail "Seu acesso ao painel da Plenitude" e cria a própria senha em `/admin/redefinir-senha`. E-mail que já tem conta é recusado com "Já existe uma conta com este e-mail."; sem nome, sem e-mail ou com e-mail inválido, o comando sai com erro e nada é criado. A chave nunca é impressa. Em produção, o envio do convite depende do SMTP do Supabase (E14) e o endereço `<site>/admin/redefinir-senha` precisa estar nas URLs de redirecionamento do Auth.


### E8 Admin: agenda (AG-01 a AG-10)

| ID | Tarefa | PRD | Depende de | h | Prior. | Etapa | Aceite verificável |
| --- | --- | --- | --- | --- | --- | --- | --- |
| E8-01 | Disponibilidade (dias, horários, intervalo, antecedência, prazo de reagendamento) | AG-02 | E7-04 | 6 | Must | 1 | Mudança reflete nos slots públicos |
| E8-02 | Bloqueios | AG-03 | E7-04 | 4 | Must | 1 | Bloqueio remove os slots do período |
| E8-03 | Lista de agendamentos com troca de status | AG-05 | E7-04 | 5 | Must | 1 | Status só segue transições válidas |
| E8-04 | Tipos de atendimento | AG-01 | E7-04 | 4 | Must | 2 | Tipo inativo some do fluxo público |
| E8-05 | Calendário dia, semana e mês | AG-04 | E8-03 | 10 | Must | 2 | Bate com `admin-agenda.png` |
| E8-06 | Agendamento manual | AG-04 | E8-05 | 5 | Must | 2 | Respeita a constraint de sobreposição |
| E8-07 | Pacientes e exclusão a pedido (LGPD) | AG-08 | E8-03 | 5 | Must | 2 | Exclusão anonimiza o histórico |
| E8-08 | Exportação CSV | AG-10 | E8-03 | 2 | Should | 2 | CSV abre no Excel com acentos corretos |
| E8-09 | Sincronização com Google Agenda | AG-09 | E5-01 | 12 | Should | 2 | Evento ocupado no Google remove o slot |

### E9 Admin: vitrine e leads (VT-01 a VT-05)

| ID | Tarefa | PRD | Depende de | h | Prior. | Etapa | Aceite verificável |
| --- | --- | --- | --- | --- | --- | --- | --- |
| E9-01 | Cadastro de modelos com fotos e texto alternativo, sem campo de preço | VT-01 | E7-04, E4-04 | 8 | Must | 1 | Foto sem alt não salva |
| E9-02 | Trava de termos proibidos ao salvar | VT-04 | E1-15, E9-01 | 2 | Must | 1 | Salvar "Teste grátis" é recusado com o termo destacado |
| E9-03 | Lista de leads | VT-05 | E7-04, E4-05 | 3 | Must | 1 | Mostra nome, WhatsApp, modelo, origem e data |
| E9-04 | Ordem, até 3 destaques, ativar e ocultar | VT-02 | E9-01 | 4 | Must | 2 | Quarto destaque é recusado |
| E9-05 | Apps e acessórios | VT-03 | E9-01 | 4 | Should | 2 | Vínculo com modelos compatíveis |
| E9-06 | Status do lead e CSV | VT-05 | E9-03 | 3 | Must | 2 | Status segue a lista do PRD |

### E10 Admin: blog (BL-01 a BL-05, BL-08), Etapa 2

| ID | Tarefa | PRD | Depende de | h | Prior. | Aceite verificável |
| --- | --- | --- | --- | --- | --- | --- |
| E10-01 | Lista de artigos com status | BL-01 | E7-04 | 3 | Must | Filtra rascunho, agendado, publicado |
| E10-02 | Editor TipTap salvando JSON e HTML sanitizado | BL-01 | E10-01 | 10 | Must | `<script>` colado é removido |
| E10-03 | Autosave | BL-01 | E10-02 | 3 | Should | Recarregar a página mantém o texto |
| E10-04 | Biblioteca de mídia com conversão para WebP | BL-04 | E4-03 | 6 | Must | Upload JPG vira WebP no Storage |
| E10-05 | Categorias e tags | BL-01 | E10-01 | 3 | Must | Inclui "Tecnologia em aparelhos auditivos" |
| E10-06 | SEO por artigo com prévia | BL-03 | E10-02 | 4 | Must | Contadores 60 e 155 caracteres |
| E10-07 | Agendamento de publicação | BL-02 | E10-02 | 4 | Must | Artigo aparece na hora marcada |
| E10-08 | Checklist ético e trava de termos | BL-05 | E1-15, E10-02 | 3 | Must | Publicar exige os 5 itens marcados |
| E10-09 | Revalidação ao publicar | BL-08 | E10-07 | 2 | Must | Página pública atualiza sem novo deploy |
| E10-10 | Vínculo de artigo com modelos citados | PRD | E10-02 | 3 | Should | Artigo mostra links para os modelos |

### E11 Blog público (BL-06 a BL-08)

| ID | Tarefa | PRD | Depende de | h | Prior. | Aceite verificável |
| --- | --- | --- | --- | --- | --- | --- |
| E11-01 | Acesso a dados de posts publicados | BL-06 | E4-03 | 2 | Must | Rascunho e agendado nunca aparecem |
| E11-02 | `/blog` com filtro por categoria, busca e paginação | BL-06 | E11-01 | 8 | Must | Bate com `blog.png`; busca em português testada |
| E11-03 | `/blog/[slug]` com autora, fontes, barra de leitura e CTA | BL-07 | E11-01 | 8 | Must | Bate com `artigo.png` |
| E11-04 | Artigos relacionados | BL-07 | E11-03 | 2 | Should | Mesma categoria primeiro |
| E11-05 | Links para modelos citados | PRD | E11-03, E3-01 | 2 | Should | Link só para modelo ativo |
| E11-06 | Schema BlogPosting | BL-08 | E11-03 | 1 | Must | Validador de dados estruturados sem erro |

### E12 Admin: depoimentos (AD-04), Etapa 2

| ID | Tarefa | PRD | Depende de | h | Prior. | Aceite verificável |
| --- | --- | --- | --- | --- | --- | --- |
| E12-01 | Cadastro com autorização obrigatória | AD-04 | E7-04, E4-08 | 4 | Could | Sem a marcação, não salva |
| E12-02 | Ordenar e ocultar | AD-04 | E12-01 | 2 | Could | Home segue a ordem |

### E13 SEO, analytics e LGPD (RF-07, RF-08, RT-05 a RT-07)

| ID | Tarefa | PRD | Depende de | h | Prior. | Aceite verificável |
| --- | --- | --- | --- | --- | --- | --- |
| E13-01 | Metadata única por página e H1 único | RT-05 | E2 | 4 | Must | Teste varre rotas públicas: title, description e um H1 |
| E13-02 | `sitemap.ts` com páginas, modelos e posts | RT-05 | E3-01, E11-01 | 2 | Must | Modelo oculto não entra |
| E13-03 | `robots.ts` bloqueando `/admin` | RT-05 | - | 1 | Must | Teste do conteúdo |
| E13-04 | Imagens Open Graph | RT-05 | E1 | 3 | Should | Cada rota tem `og:image` |
| E13-05 | JSON-LD MedicalBusiness e LocalBusiness, Person (founder), FAQPage | RT-06 | E2-01, E2-10 | 4 | Must | Nenhum dado de preço; NAP igual ao rodapé |
| E13-06 | Banner de consentimento com categorias e revogação | RF-08 | E1 | 6 | Must | Antes do aceite, nenhuma requisição a Google ou Meta |
| E13-07 | Carregamento condicional de GA4, Meta Pixel e Google Ads | RF-07 | E13-06 | 4 | Must | Scripts só após aceite (teste e2e) |
| E13-08 | Eventos de conversão com UTM e modelo | RF-07 | E13-07 | 4 | Must | WhatsApp, ligação, agendamento e lead disparam evento |
| E13-09 | Guarda de UTM na sessão | RF-07 | - | 2 | Must | UTM chega ao lead e ao agendamento |
| E13-10 | Search Console e Perfil da Empresa (NAP idêntico) | RT-07 | E14-10 | 1 | Must | Propriedade verificada |

### E14 Qualidade e lançamento (RT-04, RT-08)

| ID | Tarefa | PRD | Depende de | h | Prior. | Aceite verificável |
| --- | --- | --- | --- | --- | --- | --- |
| E14-01 | Varredura CFFa no HTML de todas as rotas públicas | VT-04 | E1-15, E2, E3 | 4 | Must | Falha a CI se aparecer termo proibido ou "Dra." |
| E14-02 | Testes de acessibilidade com axe | RT-08 | E2, E3 | 4 | Must | Zero violação séria ou crítica |
| E14-03 | Lighthouse CI mobile | RT-04 | E0-09 | 4 | Must | ≥ 90 em Home, Vitrine, Modelo, Landings, Blog e Artigo; LCP < 2,5 s |
| E14-04 | E2E de agendamento, reagendamento, cancelamento e lead | RF-02, RF-10 | E5, E3-05 | 6 | Must | Passam na CI |
| E14-05 | Checklist CFFa e LGPD assinado pela cliente | - | E14-01 | 2 | Must | Documento em `docs/` |
| E14-06 | Seed de conteúdo: 3 artigos e catálogo real | - | C-04, C-12 | 3 | Must | Conteúdo aprovado pela cliente |
| E14-07 | Treinamento da clínica e guia curto | - | E7 a E9 | 4 | Must | Guia em `docs/` |
| E14-08 | Lançamento: DNS, smoke test, monitoramento | RT-02 | tudo | 2 | Must | Checklist de lançamento completo |
| E14-09 | Testes de RLS na CI contra o schema final | RT-10 | E4-09 | 1 | Must | Job dedicado verde |
| E14-10 | Revisão final de conteúdo com a cliente | - | E14-06 | 2 | Must | Aprovação registrada |

#### Configuração das contas no lançamento (E14-08)

O site manda a visita de cada página e os eventos por conta própria, só depois do aceite (E13). As contas não podem somar envios automáticos a isso:

- Meta (Gerenciador de Eventos): a correspondência avançada automática fica desligada. O site já desliga a configuração automática (`autoConfig`) e a visita automática a cada mudança de endereço do pixel; a correspondência avançada é ligada na conta e leria e-mail e telefone dos formulários.
- GA4 (Fluxo de dados da Web, medição aprimorada): "Mudanças de página com base em eventos do histórico do navegador" fica desligada. A visita de cada rota já sai do site (`page_view` manual, `send_page_view: false`); ligada, cada navegação contaria duas vezes.

### Conteúdo dependente da cliente

Nada aqui bloqueia o desenvolvimento. Cada item é um valor em `settings`, em `content/` ou um placeholder centralizado.

| ID | Pendência | Onde entra | Placeholder até lá |
| --- | --- | --- | --- |
| C-01 | Confirmar (67) 99127-2015 como WhatsApp | `settings.whatsapp` | Usa o número do PRD |
| C-02 | Horário de funcionamento, estacionamento e acessibilidade do local | `settings`, Contato, schema | "[horários a confirmar]" |
| C-03 | Instagram da clínica | `settings.instagram` | @lucianacdelmondes |
| C-04 | Modelos Beltone trabalhados e kit de marca do distribuidor | Seed de modelos, `docs/beltone/` | Placeholders "[FOTO OFICIAL BELTONE]" |
| C-05 | Registro da clínica no CRFa | `settings.crfa`, flag | Campo vazio e desligado |
| C-06 | Consulta ao CRFa 5ª Região sobre a vitrine | Lançamento | Bloqueia só o lançamento |
| C-07 | Título de especialista em Audiologia | Flag `show_specialist_title` | Desligada |
| C-08 | Regras finais da agenda (tipos, duração, dias, horários, antecedência, prazo) | Seed e admin | Valores de exemplo da tela Admin · Agenda |
| C-09 | Logo em vetor e versão para fundo claro | `public/brand/` | Logotipo textual |
| C-10 | Fotos do ensaio na clínica | Home, A clínica | Placeholders elegantes |
| C-11 | Depoimentos autorizados | `testimonials` | Seção oculta |
| C-12 | Textos dos 3 artigos de lançamento | Seed | Artigos de exemplo marcados como rascunho |
| C-13 | Data de lançamento | E14-08 | - |

## Definição de pronto (vale para toda tarefa)

1. Gate da tarefa verde: `pnpm lint`, `pnpm typecheck`, testes do nível pedido e, quando a tarefa toca banco, `supabase test db`.
2. Testes derivados dos critérios de aceite do `spec.md`, nunca espelhando a implementação.
3. Nenhum termo proibido no conteúdo novo (a varredura roda na CI).
4. Tela nova: bate com a captura de referência na largura dela (1440 px ou 390 px), navegável por teclado, foco visível, contraste AA.
5. `tasks.md` marcado como concluído e um commit atômico com o ID, por exemplo `feat(e01): botão primário [E1-04/T3]`.
6. Push, deploy e mudanças no banco remoto só com autorização explícita para essa ação.
