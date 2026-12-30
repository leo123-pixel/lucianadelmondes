# Modelo de dados · Supabase Postgres

**Status**: aplicado nas migrations `0001` a `0016` (E3 e E4), atualizado em 2026-12-14 com a AD-029 e a AD-031.

Convenções:

- Chave primária `id uuid default gen_random_uuid()`; `created_at` e `updated_at timestamptz` em toda tabela (trigger de `updated_at`). Exceções: `settings` (`id smallint = 1`), `audit_log` (`id bigint identity`, só `created_at`), `profiles` (`user_id`), `rate_limits` (`key`, `window_start`) e as tabelas de ligação (pk composta); `booking_tokens` só tem `created_at`.
- Todo instante em `timestamptz` (UTC no banco). Regras de agenda são calculadas em `America/Campo_Grande` (AD-004).
- RLS habilitada em todas as tabelas, sem exceção. Sem política, ninguém acessa.
- Escritas do público (agendamento, lead) passam por Server Actions com o cliente service role, depois de validação, honeypot e rate limit. O papel `anon` não tem política de insert, update ou delete em nenhuma tabela.
- `hearing_aid_models` não tem coluna de preço, nem qualquer coluna de condição comercial (AD-002).

## Papéis

| Papel | Quem | Como é identificado |
| --- | --- | --- |
| `anon` | Visitante | Sem sessão |
| `recepcao` | Recepção (futuro) | `profiles.role = 'recepcao'` |
| `admin` | Luciana | `profiles.role = 'admin'` |
| `service_role` | Server Actions e cron | Chave só no servidor; ignora RLS |

Funções auxiliares (`security definer`, `stable`, `search_path` fixo):

- `is_staff()`: sessão atual tem papel `admin` ou `recepcao`.
- `is_admin()`: sessão atual tem papel `admin`.

## Tabelas

### Acesso e configuração

**profiles** · uma linha por usuário do admin
`user_id uuid pk → auth.users`, `full_name text`, `role app_role not null` (`admin` | `recepcao`), `mfa_required bool default false`.

**settings** · linha única (`id = 1`, check)
`clinic_name`, `cnpj`, `responsible_name`, `responsible_title` (padrão "Fonoaudióloga"), `crfa text null`, `show_crfa bool default false`, `show_specialist_title bool default false`, `phone_mobile`, `phone_landline`, `whatsapp`, `email`, `notification_email`, `address_street`, `address_number`, `address_district`, `address_city`, `address_state`, `address_zip`, `geo_lat numeric`, `geo_lng numeric`, `opening_hours jsonb`, `instagram`, `tagline` ("Ouça a vida em plenitude."), `booking_min_notice_hours int` (padrão 12), `reschedule_deadline_hours int` (padrão 24), `slot_step_minutes int` (padrão 30), editáveis no admin (Q34, AD-031), e `booking_horizon_days int` (padrão 30, check `> 0`): quantos dias à frente a agenda online abre, contando hoje no fuso de Campo Grande (Q38, AD-033). `notification_email` recebe os avisos de agendamento e lead.

**audit_log** · append-only (AD-031, Q35)
`actor_id uuid null` (`auth.uid()`; nulo para o service role), `action text` (`insert` | `update` | `delete`), `entity text` (nome da tabela), `entity_id text` (texto porque `settings` usa id `smallint`), `diff jsonb`, `ip inet null`, `created_at`. O trigger `write_audit_log` grava uma linha por alteração em `settings`, `posts`, `hearing_aid_models`, `testimonials`, `availability_rules`, `blocks`, `appointment_types`, `patients`, `appointments` e `leads`; em `model_apps`, o trigger `write_model_apps_audit` grava com o `id` do modelo. Em `patients`, `appointments` e `leads` o `diff` guarda só os nomes dos campos (`{"columns": [...]}`: os preenchidos no insert, os alterados no update, nenhum no delete), nunca os valores; nas demais, a linha antes e depois (`{"before": ..., "after": ...}`). Nenhuma sessão grava, altera ou apaga direto: o insert é só do trigger, o update é recusado até para a dona e o delete é só da limpeza diária, que apaga linhas com mais de 12 meses.

**rate_limits** · contadores de janela deslizante (AD-008, refinada pela AD-029)
`key text` (ex.: `login:<ip>`), `window_start timestamptz`, `count int`, pk (`key`, `window_start`). `hit_rate_limit(key, janela, limite)` soma um toque numa fatia de 1/60 da janela (1 minuto numa janela de 1 hora) e conta as fatias que começaram dentro da última janela; só o service role a executa. A limpeza diária apaga linhas com mais de 1 dia.

### Blog

**categories** `name`, `slug unique`, `description`, `sort_order`. Seed: Perda auditiva, Aparelhos auditivos, Tecnologia em aparelhos auditivos, Zumbido, Saúde auditiva no trabalho, Prevenção e proteção.

**tags** `name`, `slug unique`.

**posts** `title`, `slug unique`, `excerpt`, `content_json jsonb`, `content_html text` (sanitizado no servidor), `cover_media_id → media`, `category_id → categories`, `author_name` (padrão de `settings.responsible_name`), `sources jsonb` (lista de fontes citadas; cada item é um texto ou `{ "text", "url" }`, e só URL `http` ou `https` vira link), `status post_status` (`draft` | `scheduled` | `published`), `published_at timestamptz null`, `seo_title varchar(60)`, `seo_description varchar(155)`, `ethics_checklist jsonb` (5 itens, todos `true` para publicar), `reading_minutes int`, `cover_title varchar(40) null` (frase da capa tipográfica do cartão, com ao menos um caractere visível; nula usa o título; 0023), `search tsvector` gerado com a configuração `pt_unaccent` (0023; antes, `portuguese`), com pesos A no título, B no resumo e C no texto.

**pt_unaccent** (0023) · configuração de busca em português sem diferença de acento: cópia da `portuguese` com `extensions.unaccent` antes de `portuguese_stem` nas palavras. "audicao" acha "audição" e "zumbidos" acha "zumbido". A extensão `unaccent` fica no schema `extensions`. Refazer a coluna gerada `search` apaga e recria o índice GIN `posts_search_idx`: com muitos posts, a migration demora mais.

**post_tags** `post_id → posts`, `tag_id → tags`, pk composta.

**post_models** `post_id → posts`, `model_id → hearing_aid_models`, pk composta. Modelos citados no artigo.

**media** `storage_path`, `alt text not null`, `width`, `height`, `mime`, `bytes`, `uploaded_by → profiles`. Bucket `media` público para leitura.

### Vitrine Beltone

**hearing_aid_models** `name`, `slug unique`, `label` (ex.: "Discreto"), `summary`, `description`, `indicated_for text`, `technology_level text`, `hearing_loss_degrees text[]` (`leve`, `moderada`, `severa`, `profunda`), `styles text[]` (`retroauricular`, `intra_auricular`, `receptor_no_canal`), `features text[]`, `colors text[]`, `rechargeable bool`, `connectivity text[]` (`bluetooth`, `streaming`, `app`), `is_discreet bool`, `is_active bool default false`, `is_featured bool default false`, `sort_order int`, `seo_title`, `seo_description`. Trigger: no máximo 3 linhas com `is_featured = true`.

**hearing_aid_media** `model_id → hearing_aid_models`, `storage_path`, `alt text not null`, `sort_order`, `source text default 'Beltone'`.

**apps_accessories** `kind` (`app` | `accessory`), `name`, `slug unique`, `description`, `image_path`, `image_alt`, `is_active`, `sort_order`.

**model_apps** `model_id`, `app_accessory_id`, pk composta. Compatibilidade.

**leads** `name`, `whatsapp`, `model_id → hearing_aid_models null`, `source text` (`form_modelo`, `lp_aparelhos`, ...), `utm jsonb`, `page_path`, `consent_at timestamptz not null`, `consent_version text`, `status lead_status` (`novo` | `em_contato` | `avaliacao_agendada` | `adaptado` | `perdido`), `notes text`. O formulário grava pela função `insert_lead` (E6), que trava por WhatsApp e modelo, confere as últimas 24 horas, insere na mesma transação e devolve o id do lead e o nome do modelo para o aviso à clínica; `insert_lead_unless_recent` chama `insert_lead` e devolve só se gravou. Só o service role executa as duas (AD-029).

### Agenda

**appointment_types** `name`, `slug unique`, `description`, `duration_minutes`, `buffer_minutes default 0`, `allows_presential bool`, `allows_teleconsult bool`, `bookable_online bool`, `is_active`, `sort_order`, `color`. Check: pelo menos uma modalidade. A migration `0034_tipos_de_atendimento` cria os 6 tipos de Q33 (AD-031; teleconsulta é modalidade, AD-013), com os nomes e as descrições de Q40 (AD-033): "Avaliação auditiva" (`avaliacao-auditiva`, 40 min, "Conversa, exames e resultado explicado"), "Adaptação de aparelho" (`adaptacao`, 60, "Seleção, ajuste e orientação de uso"), "Retorno e acompanhamento" (`retorno-e-ajuste`, 30, "Para quem já é paciente") e "Tampão sob medida" (`tampao`, 30, "Natação, EPI ou pós-cirúrgico") agendáveis online; "Seleção e teste de aparelho" (60) e "Manutenção e limpeza" (30), sem descrição, só na agenda interna até a Luciana confirmar as durações. Teleconsulta só em avaliação auditiva e retorno e acompanhamento.

**availability_rules** `weekday smallint` (0 a 6), `start_time time`, `end_time time`, `valid_from date null`, `valid_to date null`. Check `end_time > start_time`. Intervalos são a ausência de regra (ex.: 08:00 a 12:00 e 13:30 a 18:00). O seed local cria segunda a sexta, 08:00 a 12:00 e 13:30 a 18:00 (Q34); produção começa sem regra até a Luciana cadastrar o horário dela.

**blocks** `starts_at`, `ends_at`, `reason text`, `created_by → profiles`. Check `ends_at > starts_at`.

**external_busy** `source` (`google`), `external_id`, `starts_at`, `ends_at`, `synced_at`. Preenchida pela sincronização do Google (Etapa 2); o motor de slots já a considera.

**patients** `name`, `whatsapp`, `email`, `consent_at not null`, `consent_version`, `anonymized_at null`. Sem nenhum dado clínico (AG-08).

**appointments** `patient_id → patients`, `type_id → appointment_types`, `modality` (`presencial` | `teleconsulta`), `starts_at`, `ends_at`, `status appointment_status` (`pendente` | `confirmado` | `realizado` | `faltou` | `cancelado`), `interest_model_id → hearing_aid_models null`, `source text`, `utm jsonb`, `reminder_sent_at null`, `google_event_id null`, `created_by → profiles null`. Check `ends_at > starts_at`. Constraint de exclusão (GiST): nenhum par de agendamentos com status diferente de `cancelado` pode ter `tstzrange(starts_at, ends_at, '[)')` sobreposto; horários encostados são aceitos (AD-005). O trigger `appointments_check_modality` (antes de insert e de update de `type_id` ou `modality`, função `check_appointment_modality()`, security definer) recusa com `check_violation` a teleconsulta num tipo sem `allows_teleconsult` e o presencial num tipo sem `allows_presential`, para qualquer sessão (BK-07, AC 2).

**booking_tokens** `appointment_id → appointments`, `purpose` (`reschedule` | `cancel`), `token_hash text unique`, `expires_at`, `used_at null`. O token em si é um valor aleatório com a sua assinatura HMAC-SHA256 (`BOOKING_TOKEN_SECRET`), e só o SHA-256 do token inteiro fica no banco. Cada agendamento feito pelo site nasce com um token de cada finalidade, que vale até o início do atendimento (`expires_at = starts_at`).

### Depoimentos

**testimonials** `first_name`, `city`, `text`, `authorization_on_file bool not null`, `authorization_date date not null`, `authorization_ref text`, `is_visible bool default false`, `sort_order`. Check `authorization_on_file = true`.

### Funções da agenda pública

As três rodam com `security invoker` e só o `service_role` as executa (`revoke` de `public`, `anon` e `authenticated`); o site as chama pelas Server Actions, depois de conferir o horário no motor de slots. Todas devolvem `jsonb` com `status`.

- **`book_appointment(p_type_id, p_modality, p_starts_at, p_name, p_whatsapp, p_email, p_consent_at, p_consent_version, p_interest_model_id, p_source, p_utm, p_reschedule_hash, p_cancel_hash)`** (0019): numa transação, reaproveita o paciente do mesmo WhatsApp (trava consultiva por WhatsApp; atualiza nome, e-mail e aceite) ou cria um, grava o agendamento `confirmado` com `ends_at = starts_at + duration_minutes + buffer_minutes` e os 2 tokens. Tipo inativo ou fora do online levanta `check_violation`. Se a trava de exclusão recusar o horário, nada fica gravado, nem o paciente, e a resposta é `{"status": "taken"}`; senão, `{"status": "ok", "appointment_id", "ends_at"}`.
- **`reschedule_appointment(p_token_hash, p_starts_at, p_reschedule_hash, p_cancel_hash)`** (0020): trava o token de reagendar e o agendamento (`for update`). Responde `invalid` sem token com esse hash e essa finalidade; `expired` com o token usado, vencido ou o agendamento cancelado; `deadline` a menos de `settings.reschedule_deadline_hours` do início; `taken` se o novo horário colide (nada muda). No `ok`, move o agendamento, marca os 2 tokens antigos como usados e grava 2 novos, que valem até o novo início.
- **`cancel_appointment(p_token_hash)`** (0020): as mesmas checagens com o token de cancelar; no `ok`, deixa o agendamento `cancelado` e marca como usados os tokens dele que ainda valiam.
- **`reschedule_appointment`** (0021, mesma assinatura): no `ok`, zera também `reminder_sent_at`, para o horário novo ganhar lembrete, e devolve `{"status": "ok", "starts_at", "sequence"}`, em que `sequence` é o número de reagendamentos (tokens de reagendar do agendamento menos 1), o `SEQUENCE` do `.ics` do e-mail.

### Funções do blog

- **`list_published_posts(p_category, p_query, p_offset, p_limit)`** (0024, busca refeita em 0025): a listagem pública de `/blog` numa chamada. Roda com `security invoker` (a RLS de quem chama vale) e só `anon` e `authenticated` a executam. Devolve `id`, `slug`, `title`, `cover_title`, `excerpt`, `category_id`, `category_name`, `category_slug`, `reading_minutes`, `published_at`, `cover_path`, `cover_alt` (de `media`) e `total`, o número de resultados de todas as páginas (`count(*) over ()`). Filtra `status = 'published'` e `published_at <= now()` também no `where`; `p_category` vazio é todas as categorias, senão o slug da categoria; `p_query` vazio ou só com espaços não busca, senão busca com `plainto_tsquery('public.pt_unaccent', left(p_query, 100))`, que trata o que foi digitado como texto: junta as palavras com E, e hífen, aspas e "or" não são operadores. Ordena por `ts_rank` e depois `published_at desc` com busca, por `published_at desc` sem ela; `p_offset` mínimo 0 e `p_limit` entre 1 e 24. O destaque, as páginas e o 404 da página além da última ficam no código (`src/lib/blog`).

### Funções do lembrete

Chamadas pela rota `/api/cron/lembretes` (E6). Rodam com `security invoker` e só o `service_role` as executa.

- **`claim_reminders(p_from, p_to)`** (0021): num só `update`, marca `reminder_sent_at = now()` nos agendamentos `confirmado` com `reminder_sent_at` nulo, `starts_at` em `[p_from, p_to)` e paciente com e-mail, e devolve deles `id`, `starts_at`, `ends_at`, `claimed_at` (a marca gravada), `modality`, `type_name`, `name` e `email`. A trava de linha do `update` faz uma rodada concorrente não achar a mesma linha: só quem marcou envia. A janela é o dia seguinte de Campo Grande, calculada no código.
- **`release_reminder(p_id, p_claimed_at)`** (0021): volta `reminder_sent_at` a nulo só se ainda for exatamente a marca dada (com microssegundos) e devolve se mudou; o lembrete que falhou sai na próxima rodada do dia.

## Relações

```mermaid
erDiagram
  profiles ||--o{ media : envia
  categories ||--o{ posts : agrupa
  posts ||--o{ post_tags : tem
  tags ||--o{ post_tags : marca
  posts ||--o{ post_models : cita
  hearing_aid_models ||--o{ post_models : citado
  media ||--o{ posts : capa
  hearing_aid_models ||--o{ hearing_aid_media : fotos
  hearing_aid_models ||--o{ model_apps : compativel
  apps_accessories ||--o{ model_apps : compativel
  hearing_aid_models ||--o{ leads : interesse
  patients ||--o{ appointments : marca
  appointment_types ||--o{ appointments : tipo
  hearing_aid_models ||--o{ appointments : interesse
  appointments ||--o{ booking_tokens : links
  profiles ||--o{ blocks : cria
  profiles ||--o{ appointments : cria
```

## Matriz RLS

L = select, I = insert, U = update, D = delete. "-" = nenhum acesso. Linhas viram testes pgTAP na E4-09.

| Tabela | anon | recepcao | admin |
| --- | --- | --- | --- |
| profiles | - | L (própria linha) | LIUD |
| settings | - (lido pelo servidor via view `public_settings`) | L | LU |
| audit_log | - | - | L |
| rate_limits | - | - | - |
| categories, tags | L | L | LIUD |
| posts | L se `status = 'published'` e `published_at <= now()` | L publicados | LIUD |
| post_tags, post_models | L do post publicado | L do post publicado | LIUD |
| media | L | L | LIUD |
| hearing_aid_models | L se `is_active` | L | LIUD |
| hearing_aid_media, model_apps | L do modelo ativo | L | LIUD |
| apps_accessories | L se `is_active` | L | LIUD |
| leads | - | LU | LIUD |
| appointment_types | L se `is_active and bookable_online` | L | LIUD |
| availability_rules | - | L | LIUD |
| blocks | - | LIUD | LIUD |
| external_busy | - | L | L |
| patients | - | LIU | LIUD |
| appointments | - | LIU | LIUD |
| booking_tokens | - | - | - (só service role) |
| testimonials | L se `is_visible` | L | LIUD |

`public_settings` é uma view `security_invoker = false` que expõe só os campos públicos de `settings` (nome, CNPJ, responsável, telefones, endereço, horário, Instagram, assinatura e o CRFa apenas se `show_crfa`).

Slots livres nunca expõem agendamentos: o motor roda no servidor com service role e devolve só horários.

O teste `supabase/tests/0016_matriz_rls.test.sql` percorre esta matriz célula por célula, nas sessões anônima, recepção e admin.

## Limpeza diária

O job `limpeza-diaria` do `pg_cron` roda às 07:17 UTC (03:17 em Campo Grande) e chama `cleanup_expired_data()`, que apaga `rate_limits` com mais de 1 dia, `booking_tokens` vencidos há mais de 30 dias e `audit_log` com mais de 12 meses. Nenhuma sessão do site executa a função.

## Migrations

| Migration | Cria ou muda |
| --- | --- |
| `0001_extensions` | `btree_gist` |
| `0002_catalogo` | `hearing_aid_models`, `hearing_aid_media`, `apps_accessories`, `model_apps`, `set_updated_at`, limite de 3 destaques |
| `0003_leads` | `leads` |
| `0004_rate_limits` | `rate_limits`, `hit_rate_limit` |
| `0005_rate_limit_janela_deslizante` | `hit_rate_limit` de janela deslizante (AD-029) |
| `0006_lead_sem_duplicidade` | `insert_lead_unless_recent` (AD-029) |
| `0007_papeis` | `app_role`, `profiles`, `is_staff()`, `is_admin()` |
| `0008_settings` | `settings`, view `public_settings` |
| `0009_blog` | `categories`, `tags`, `media`, `posts`, `post_tags`, `post_models` |
| `0010_storage_media` | bucket `media` e suas políticas |
| `0011_depoimentos` | `testimonials` |
| `0012_agenda_regras` | `appointment_types`, `availability_rules`, `blocks`, `external_busy` |
| `0013_agenda_agendamentos` | `patients`, `appointments`, `booking_tokens` |
| `0014_catalogo_equipe` | políticas da equipe no catálogo e nos leads (AD-016, AD-027) |
| `0015_audit_log` | `audit_log` e os triggers de registro |
| `0016_limpeza` | `cleanup_expired_data()` e o job diário |
| `0017_texto_nao_vazio` | checks de texto obrigatório com ao menos um caractere visível (`media`, `hearing_aid_media`, `apps_accessories`, `testimonials`) |
| `0018_agenda_publica` | `settings.booking_horizon_days`, `check_appointment_modality()` e o trigger `appointments_check_modality` |
| `0019_book_appointment` | `book_appointment` |
| `0020_link_agendamento` | `reschedule_appointment` e `cancel_appointment` |
| `0021_notificacoes` | `reschedule_appointment` que zera o lembrete e devolve `sequence`, `claim_reminders`, `release_reminder` |
| `0022_lead_aviso` | `insert_lead`, que devolve o id do lead e o nome do modelo; `insert_lead_unless_recent` passa a chamá-la |
| `0023_blog_busca` | extensão `unaccent` (schema `extensions`), configuração `pt_unaccent`, `posts.search` refeita com ela e o índice GIN, `posts.cover_title` |
| `0024_blog_listagem` | `list_published_posts` |
| `0034_tipos_de_atendimento` | as 6 linhas de `appointment_types` |
| `0035_dominio_oficial` | padrão e valor de `settings.email` e `settings.notification_email` no domínio `centroauditivoplenitude.com.br` |

## Fora do modelo

Sem tabelas de palestras corporativas, preço, pagamento, carrinho ou prontuário.
