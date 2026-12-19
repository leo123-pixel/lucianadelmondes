# E7 Admin: acesso (mínimo da Etapa 1) Specification

**Approved**: 2026-12-19 - user: "Aprovar o spec" (resposta a "Aprova a spec do E7?")

## Problem Statement

A clínica ainda não tem como entrar no site para cuidar da agenda, da vitrine e dos leads. O banco já tem os papéis (`profiles`, `is_staff`, `is_admin`) e as políticas RLS, mas não há login, recuperação de senha, proteção do `/admin` nem a moldura do painel. O E8 e o E9 dependem deste épico.

## Goals

- [ ] A Luciana entra com e-mail e senha, recupera a senha sozinha e sai quando quiser.
- [ ] Ninguém sem conta chega ao `/admin`, e o `/admin` fica fora do Google e das ferramentas de medição.
- [ ] O painel tem a moldura do menu lateral da captura 11, usável de 390 a 1440 px.

## Out of Scope

| Feature | Reason |
| --- | --- |
| Painel inicial com números e listas (E7-06) | Etapa 2 (AD-043, 6) |
| Convite de usuários e conta da recepção (E7-07) | Etapa 2 (AD-043, 1) |
| Verificação em duas etapas (E7-08) | Etapa 2 |
| Conteúdo da Agenda, da Vitrine e dos Leads | E8 e E9; aqui as três páginas existem só com o título |
| SMTP de produção para o e-mail de recuperação | E14 (AD-043, 3) |
| Blog, Depoimentos, Pacientes e Configurações no menu | Entram quando forem construídos (AD-043, 5) |

---

## Assumptions & Open Questions

| Assumption / decision | Chosen default | Rationale | Confirmed? |
| --- | --- | --- | --- |
| Criação da conta | `pnpm admin:criar --nome "<nome>" --email "<e-mail>"` cria o usuário no Supabase Auth e a linha `profiles` com papel `admin`, e manda o e-mail para a pessoa definir a senha; o cadastro público fica desligado | AD-043, 1 | y - AD-043 |
| Bloqueio por tentativas | 6ª tentativa errada em 15 minutos com o mesmo e-mail bloqueia por 15 minutos, mesmo com a senha certa; mensagem única "E-mail ou senha incorretos." | AD-043, 2; aceite do plano (E7-01) | y - AD-043 |
| Recuperação | Link de uso único no e-mail, válido por 1 hora; resposta sempre "Se o e-mail estiver cadastrado, enviamos um link para criar uma nova senha." | AD-043, 3 | y - AD-043 |
| Senha nova | Pelo menos 10 caracteres, digitada duas vezes | Padrão técnico; o Supabase exige pelo menos 6 | y - aprovação da spec |
| Sessão | Expira com 2 horas sem uso e 12 horas depois do login; volta ao login com `?voltar=<caminho>` e, depois de entrar, à página | AD-043, 4 | y - AD-043 |
| Menu lateral | Desenho da captura 11: grafite, logo oficial com "PAINEL", itens com ícone, item atual em ouro sobre fundo marcado, nome da pessoa e "Sair" embaixo; só Agenda, Vitrine e Leads; abaixo de 1024 px, botão "Menu" abre o menu por cima | AD-043, 5 | y - AD-043 |
| `/admin` | Leva a `/admin/agenda` | AD-043, 6 | y - AD-043 |
| Proteção | `X-Robots-Tag: noindex, nofollow` em toda resposta de `/admin`; anônimo vai a `/admin/login?voltar=<caminho>`; nenhuma ferramenta de medição nem aviso de cookies no admin (só cookies necessários) | AD-043, 7 | y - AD-043 |
| Tela de login | Sem captura: fundo grafite, logo oficial, "Entrar no painel", e-mail, senha, "Entrar" e "Esqueci minha senha"; sem menu do site, sem WhatsApp flutuante | Padrão das telas escuras do E1; textos para a Luciana revisar | y - aprovação da spec |
| Conta sem perfil | Usuário do Auth sem linha em `profiles` não entra: "Esta conta não tem acesso ao painel." e a sessão é encerrada | `is_staff()` decide o acesso, como nas políticas RLS | y - aprovação da spec |

**Open questions:** none.

---

## User Stories

### P1: Entrar e sair ⭐ MVP

**User Story**: Como fonoaudióloga, quero entrar no painel com e-mail e senha e sair quando terminar.

**Why P1**: Sem login, nada do admin existe (AD-01).

**Acceptance Criteria**:

1. WHEN uma pessoa com conta de equipe envia e-mail e senha certos em `/admin/login` THEN the system SHALL abrir a sessão e levá-la ao caminho de `?voltar=` quando ele começa com `/admin`, ou a `/admin/agenda`.
2. WHEN o e-mail ou a senha estão errados THEN the system SHALL mostrar "E-mail ou senha incorretos." sem dizer qual dos dois, e manter o e-mail digitado.
3. WHEN a sexta tentativa errada com o mesmo e-mail acontece em 15 minutos THEN the system SHALL recusar as tentativas desse e-mail por 15 minutos, mesmo com a senha certa, com "Muitas tentativas. Tente de novo em 15 minutos."
4. IF a conta existe no Auth mas não tem linha em `profiles` THEN the system SHALL encerrar a sessão e mostrar "Esta conta não tem acesso ao painel."
5. WHEN a pessoa toca "Sair" THEN the system SHALL encerrar a sessão e levá-la a `/admin/login` com "Você saiu do painel."
6. IF `?voltar=` aponta para fora de `/admin` THEN the system SHALL ignorá-lo e levar a `/admin/agenda`.

**Independent Test**: Criar a conta com `pnpm admin:criar`, entrar, sair, errar a senha seis vezes.

---

### P1: Recuperar a senha ⭐ MVP

**User Story**: Como fonoaudióloga, quero criar uma senha nova sozinha quando esquecer a minha.

**Why P1**: AD-01; sem isso, a clínica depende do Leonardo para entrar.

**Acceptance Criteria**:

1. WHEN a pessoa envia um e-mail em `/admin/recuperar-senha` THEN the system SHALL responder "Se o e-mail estiver cadastrado, enviamos um link para criar uma nova senha.", exista a conta ou não.
2. WHEN o e-mail é de uma conta de equipe THEN the system SHALL mandar um e-mail em português com o link para `/admin/redefinir-senha`, válido por 1 hora e de uso único.
3. WHEN a pessoa abre um link válido e envia duas vezes a mesma senha nova de pelo menos 10 caracteres THEN the system SHALL trocar a senha, encerrar as outras sessões e levá-la a `/admin/agenda`.
4. IF o link expirou ou já foi usado THEN the system SHALL mostrar "Este link não vale mais. Peça um novo." com o link para `/admin/recuperar-senha`.
5. IF as duas senhas diferem ou a senha tem menos de 10 caracteres THEN the system SHALL não trocar a senha e dizer o motivo junto do campo.
6. WHEN o mesmo e-mail pede mais de 3 links em 15 minutos THEN the system SHALL não mandar outro e responder com a mesma frase do AC 1.

**Independent Test**: Pedir o link, abrir o e-mail no Mailpit local, trocar a senha, tentar o link de novo.

---

### P1: Criar a conta da clínica ⭐ MVP

**User Story**: Como responsável técnico, quero criar a conta da Luciana sem abrir cadastro público.

**Why P1**: Sem conta, ninguém entra (AD-043, 1).

**Acceptance Criteria**:

1. WHEN o Leonardo roda `pnpm admin:criar --nome "<nome>" --email "<e-mail>"` com as variáveis do Supabase do ambiente THEN the system SHALL criar o usuário no Auth, a linha `profiles` com papel `admin` e mandar o e-mail para a pessoa criar a senha.
2. IF o e-mail já tem conta THEN the system SHALL não criar outra e dizer "Já existe uma conta com este e-mail."
3. IF falta o nome ou o e-mail, ou o e-mail é inválido THEN the system SHALL sair com erro e não criar nada.
4. The system SHALL manter o cadastro público do Supabase Auth desligado.

**Independent Test**: Rodar o comando no ambiente local e ver o usuário, o perfil e o e-mail no Mailpit.

---

### P1: Painel protegido ⭐ MVP

**User Story**: Como clínica, quero que só a equipe veja o `/admin` e que ele nunca apareça no Google nem nas ferramentas de anúncio.

**Why P1**: RT-10, LGPD (dados de pacientes e leads).

**Acceptance Criteria**:

1. WHEN uma pessoa sem sessão abre qualquer endereço de `/admin` fora de `/admin/login`, `/admin/recuperar-senha` e `/admin/redefinir-senha` THEN the system SHALL levá-la a `/admin/login?voltar=<caminho>`.
2. The system SHALL responder toda página de `/admin` com o cabeçalho `X-Robots-Tag: noindex, nofollow` e a marca `robots` `noindex, nofollow`.
3. The system SHALL não carregar ferramenta de medição, não registrar evento e não mostrar o aviso de cookies em `/admin`.
4. WHEN uma pessoa com sessão abre `/admin` THEN the system SHALL levá-la a `/admin/agenda`.
5. WHEN uma pessoa com sessão abre `/admin/login` THEN the system SHALL levá-la a `/admin/agenda`.
6. The system SHALL deixar `/admin` fora do sitemap e bloqueado no `robots.txt`.

**Independent Test**: Abrir `/admin/agenda` sem sessão, ler os cabeçalhos, conferir que nenhum pedido sai para o Google ou o Meta.

---

### P1: Sessão que expira ⭐ MVP

**User Story**: Como clínica, quero que o painel feche sozinho num computador esquecido aberto.

**Why P1**: AD-01 ("sessão que expira"), E7-05.

**Acceptance Criteria**:

1. WHEN passam 2 horas sem nenhuma página de `/admin` aberta ou ação enviada THEN the system SHALL encerrar a sessão na próxima requisição e levar a `/admin/login?voltar=<caminho>` com "Sua sessão expirou. Entre de novo."
2. WHEN passam 12 horas desde o login THEN the system SHALL encerrar a sessão da mesma forma, mesmo com uso contínuo.
3. WHILE a sessão está dentro dos dois prazos, cada página aberta ou ação enviada no `/admin` SHALL renovar o prazo de 2 horas.
4. WHEN uma ação (Server Action) chega com a sessão expirada THEN the system SHALL não executá-la.

**Independent Test**: Com o relógio do teste adiantado 2 horas e 1 minuto, abrir uma página do admin e ser levado ao login.

---

### P1: Moldura do painel ⭐ MVP

**User Story**: Como fonoaudióloga, quero um painel com menu claro, no computador e no celular.

**Why P1**: AD-02, E7-04 ("usável em 390 px"); o E8 e o E9 entram nesta moldura.

**Acceptance Criteria**:

1. WHEN a pessoa abre `/admin/agenda` numa janela de 1440 px THEN the system SHALL mostrar o menu lateral de `.specs/features/e07-admin-acesso/captures/admin-painel.png`, salvo o que `## Differences from the source` lista.
2. The system SHALL mostrar no menu só "Agenda", "Vitrine" e "Leads", ligados a `/admin/agenda`, `/admin/vitrine` e `/admin/leads`, com o item da página atual marcado e com `aria-current="page"`.
3. The system SHALL mostrar embaixo do menu a inicial e o nome da pessoa (`profiles.full_name`) e o botão "Sair".
4. WHILE a janela tem menos de 1024 px o system SHALL esconder o menu atrás de um botão "Menu" no topo, que o abre por cima da página, fecha com "Fechar", com Esc e ao escolher um item, e devolve o foco ao botão.
5. The system SHALL fazer o painel funcionar só com teclado, com link "Pular para o conteúdo", alvos de pelo menos 44 × 44 px, texto de leitura de pelo menos 18 px, contraste AA e sem animação com `prefers-reduced-motion`, de 320 a 1440 px sem rolagem lateral.
6. The system SHALL ter em `/admin/agenda`, `/admin/vitrine` e `/admin/leads` um `<h1>` com o nome da seção, à espera do E8 e do E9.

**Independent Test**: Entrar e usar o menu a 1440 e a 390 px, só com teclado.

---

## Edge Cases

- WHEN o banco ou o Auth estão fora do ar no login THEN the system SHALL mostrar "Não conseguimos entrar agora. Tente de novo em alguns minutos." sem contar a tentativa.
- WHEN o perfil da pessoa é apagado com a sessão aberta THEN the system SHALL encerrar a sessão na próxima requisição.
- IF o JavaScript está desligado THEN o login, a recuperação e o "Sair" SHALL funcionar (formulários comuns).

---

## Requirement Traceability

| Requirement ID | Story | Phase | Status |
| --- | --- | --- | --- |
| AU-01 | P1: Entrar e sair | T1, T4, T8 | Verified |
| AU-02 | P1: Recuperar a senha | T5, T9 | Verified |
| AU-03 | P1: Criar a conta da clínica | T1, T6, T9 | Verified |
| AU-04 | P1: Painel protegido | T1, T3, T7, T8 | Verified |
| AU-05 | P1: Sessão que expira | T2, T3, T8 | Verified |
| AU-06 | P1: Moldura do painel | T7, T10 | Verified |

**Coverage:** 6 total, 6 mapped to tasks, 0 unmapped. Verificado em 2026-12-19 (71 provas verdes em 61df50d).

---

## Differences from the source

| Source says | This spec does | Why | Approved? |
| --- | --- | --- | --- |
| Captura 11: menu com Início, Agenda, Blog, Vitrine, Leads, Depoimentos, Pacientes e Configurações | Só Agenda, Vitrine e Leads | AD-043, 5: sem link para tela que não existe na Etapa 1 | y (AD-043) |
| Captura 11: imagem quebrada ao lado de "PAINEL" | Logo oficial (`/brand/logo-plenitude.png`, variante do cabeçalho) ao lado de "PAINEL" em Cinzel caixa alta | A captura não tem o arquivo; AD-038 e AD-039 | y (AD-043) |
| Captura 11: área principal com saudação, números, próximos atendimentos, ocupação, leads e artigos | Só o título da seção; o painel inicial é da Etapa 2 e a Agenda é do E8 | AD-043, 6 | y (AD-043) |
| Captura 11: só desktop | Abaixo de 1024 px, botão "Menu" e menu por cima | E7-04 pede uso em 390 px | y (AD-043) |
| Captura 11: itens do menu, nome e "Sair" com uns 13 a 15 px | 18 px | Texto de leitura de pelo menos 18 px (AU-06, CLAUDE.md); a posição e o passo dos itens são os da captura | y - 2026-12-19, user: "Aceitar as três"; confirmado: "Aceito as três diferenças do menu da etapa 7: texto de 18 px, logo de 44 px e ícones feitos à mão." |
| Captura 11: caixa da imagem ao lado de "PAINEL" com 38 px de altura | Logo oficial com 44 px de altura, na mesma borda de cima e sem mudar o início do primeiro item | Variante do cabeçalho da logo oficial, sem alteração | y - 2026-12-19, user: "Aceitar as três"; confirmado: "Aceito as três diferenças do menu da etapa 7: texto de 18 px, logo de 44 px e ícones feitos à mão." |
| Captura 11: ícones de calendário, ouvido e duas pessoas | Os mesmos motivos desenhados à mão, no mesmo traço e na mesma caixa de 18 px | A captura não traz os arquivos dos ícones | y - 2026-12-19, user: "Aceitar as três"; confirmado: "Aceito as três diferenças do menu da etapa 7: texto de 18 px, logo de 44 px e ícones feitos à mão." |

---

## Sources

- `docs/PRD.md` AD-01, AD-02, AD-05, RT-10
- `docs/plan/PLAN.md` E7-01 a E7-05; `docs/plan/ROUTES.md` (rotas do admin); `docs/plan/DATA-MODEL.md` (papéis)
- `supabase/migrations/0007_papeis.sql` (`profiles`, `is_staff`, `is_admin`)
- `.specs/STATE.md` AD-016, AD-038, AD-039, AD-043
- ![admin-painel](captures/admin-painel.png) - binding - só o menu lateral, em 1440 px

---

## Success Criteria

- [ ] A Luciana entra, recupera a senha e sai sem ajuda.
- [ ] Nenhuma página do `/admin` abre sem sessão, aparece no Google ou carrega ferramenta de medição.
- [ ] O menu bate com a captura, salvo as diferenças aprovadas, e funciona em 390 px.
