# Modelo de dados · Supabase Postgres

**Status**: rascunho para aprovação (2026-12-09). Vira migrations na E4.

Convenções:

- Chave primária `id uuid default gen_random_uuid()`; `created_at` e `updated_at timestamptz` em toda tabela (trigger de `updated_at`).
- Todo instante em `timestamptz` (UTC no banco). Regras de agenda são calculadas em `America/Campo_Grande` (AD-004).
- RLS habilitada em todas as tabelas, sem exceção. Sem política, ninguém acessa.
- Escritas do público (agendamento, lead) passam por Server Actions com o cliente service role, depois de validação, honeypot e rate limit. O papel `anon` não tem política de insert em nenhuma tabela.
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
`clinic_name`, `cnpj`, `responsible_name`, `responsible_title` (padrão "Fonoaudióloga"), `crfa text null`, `show_crfa bool default false`, `show_specialist_title bool default false`, `phone_mobile`, `phone_landline`, `whatsapp`, `email`, `notification_email`, `address_street`, `address_number`, `address_district`, `address_city`, `address_state`, `address_zip`, `geo_lat numeric`, `geo_lng numeric`, `opening_hours jsonb`, `instagram`, `tagline` ("Ouça a vida em plenitude."), `booking_min_notice_hours int`, `reschedule_deadline_hours int`, `slot_step_minutes int`.

**audit_log** · append-only
`actor_id uuid null`, `action text`, `entity text`, `entity_id uuid`, `diff jsonb`, `ip inet null`, `created_at`. Preenchida por trigger nas tabelas do admin.

**rate_limits** · contadores de janela fixa (AD-008)
`key text` (ex.: `login:<ip>`), `window_start timestamptz`, `count int`, pk (`key`, `window_start`). Limpeza diária.

### Blog

**categories** `name`, `slug unique`, `description`, `sort_order`. Seed: Perda auditiva, Aparelhos auditivos, Tecnologia em aparelhos auditivos, Zumbido, Saúde auditiva no trabalho, Prevenção e proteção.

**tags** `name`, `slug unique`.

**posts** `title`, `slug unique`, `excerpt`, `content_json jsonb`, `content_html text` (sanitizado no servidor), `cover_media_id → media`, `category_id → categories`, `author_name` (padrão de `settings.responsible_name`), `sources jsonb` (lista de fontes citadas), `status post_status` (`draft` | `scheduled` | `published`), `published_at timestamptz null`, `seo_title varchar(60)`, `seo_description varchar(155)`, `ethics_checklist jsonb` (5 itens, todos `true` para publicar), `reading_minutes int`, `search tsvector` gerado com configuração `portuguese`.

**post_tags** `post_id → posts`, `tag_id → tags`, pk composta.

**post_models** `post_id → posts`, `model_id → hearing_aid_models`, pk composta. Modelos citados no artigo.

**media** `storage_path`, `alt text not null`, `width`, `height`, `mime`, `bytes`, `uploaded_by → profiles`. Bucket `media` público para leitura.

### Vitrine Beltone

**hearing_aid_models** `name`, `slug unique`, `label` (ex.: "Discreto"), `summary`, `description`, `indicated_for text`, `technology_level text`, `hearing_loss_degrees text[]` (`leve`, `moderada`, `severa`, `profunda`), `styles text[]` (`retroauricular`, `intra_auricular`, `receptor_no_canal`), `features text[]`, `colors text[]`, `rechargeable bool`, `connectivity text[]` (`bluetooth`, `streaming`, `app`), `is_discreet bool`, `is_active bool default false`, `is_featured bool default false`, `sort_order int`, `seo_title`, `seo_description`. Trigger: no máximo 3 linhas com `is_featured = true`.

**hearing_aid_media** `model_id → hearing_aid_models`, `storage_path`, `alt text not null`, `sort_order`, `source text default 'Beltone'`.

**apps_accessories** `kind` (`app` | `accessory`), `name`, `slug unique`, `description`, `image_path`, `image_alt`, `is_active`, `sort_order`.

**model_apps** `model_id`, `app_accessory_id`, pk composta. Compatibilidade.

**leads** `name`, `whatsapp`, `model_id → hearing_aid_models null`, `source text` (`form_modelo`, `lp_aparelhos`, ...), `utm jsonb`, `page_path`, `consent_at timestamptz not null`, `consent_version text`, `status lead_status` (`novo` | `em_contato` | `avaliacao_agendada` | `adaptado` | `perdido`), `notes text`.

### Agenda

**appointment_types** `name`, `slug unique`, `description`, `duration_minutes`, `buffer_minutes default 0`, `allows_presential bool`, `allows_teleconsult bool`, `bookable_online bool`, `is_active`, `sort_order`, `color`. Seed com os 7 tipos do PRD.

**availability_rules** `weekday smallint` (0 a 6), `start_time time`, `end_time time`, `valid_from date null`, `valid_to date null`. Intervalos são a ausência de regra (ex.: 08:00 a 12:00 e 13:30 a 18:00).

**blocks** `starts_at`, `ends_at`, `reason text`, `created_by → profiles`. Check `ends_at > starts_at`.

**external_busy** `source` (`google`), `external_id`, `starts_at`, `ends_at`, `synced_at`. Preenchida pela sincronização do Google (Etapa 2); o motor de slots já a considera.

**patients** `name`, `whatsapp`, `email`, `consent_at not null`, `consent_version`, `anonymized_at null`. Sem nenhum dado clínico (AG-08).

**appointments** `patient_id → patients`, `type_id → appointment_types`, `modality` (`presencial` | `teleconsulta`), `starts_at`, `ends_at`, `status appointment_status` (`pendente` | `confirmado` | `realizado` | `faltou` | `cancelado`), `interest_model_id → hearing_aid_models null`, `source text`, `utm jsonb`, `reminder_sent_at null`, `google_event_id null`, `created_by → profiles null`. Constraint de exclusão (extensão `btree_gist`): nenhum par de agendamentos com status diferente de `cancelado` pode ter `tstzrange(starts_at, ends_at)` sobreposto (AD-005).

**booking_tokens** `appointment_id → appointments`, `purpose` (`reschedule` | `cancel`), `token_hash text unique`, `expires_at`, `used_at null`. O token em si é assinado (HMAC) e só o hash fica no banco.

### Depoimentos

**testimonials** `first_name`, `city`, `text`, `authorization_on_file bool not null`, `authorization_date date not null`, `authorization_ref text`, `is_visible bool default false`, `sort_order`. Check `authorization_on_file = true`.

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
| post_tags, post_models | L do post publicado | L | LIUD |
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

## Fora do modelo

Sem tabelas de palestras corporativas, preço, pagamento, carrinho ou prontuário.
