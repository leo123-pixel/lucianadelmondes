# E9 Admin: vitrine e leads (mínimo da Etapa 1) Design

**Spec**: `.specs/features/e09-admin-vitrine-leads/spec.md`
**Status**: Approved (com as tarefas, 2026-12-22)

---

## Architecture Overview

O mesmo desenho do E8: as páginas leem e gravam com a sessão da pessoa (`createClient`, RLS), nunca com o service role, o estado da tela fica na URL e cada gravação que dá certo termina em redirecionamento. O modelo é salvo por uma função do banco, numa transação; as regras das fotos ficam em triggers, para valerem também numa chamada direta. O arquivo da foto passa pelo servidor, que confere o conteúdo, reduz e grava no bucket `media`.

```mermaid
graph TD
    VI["/admin/vitrine"] --> LV[leitura.ts: lista e modelo]
    NO["/admin/vitrine/novo"] --> SA[salvarModeloAction]
    ED["/admin/vitrine/[id]"] --> SA
    ED --> MO[mostrarAction / ocultarAction]
    ED --> FO[enviarFotoAction / salvarDescricaoAction / removerFotoAction]
    SA --> VA[modelo.ts: limites, endereço, termos proibidos] --> RPC[save_model numa transação]
    FO --> PR[foto.ts: tipo real, 4 MB, WebP sem metadados] --> ST[(Storage: media/vitrine)]
    PR --> HM[(hearing_aid_media)]
    MO --> DB[(hearing_aid_models)]
    RPC --> DB
    DB --> TR[trigger: ativo tem foto, até 8 fotos, audit_log]
    HM --> TR
    LE["/admin/leads"] --> LL[leitura.ts: leads e novos da semana] --> LD[(leads)]
    DB --> SITE[vitrine, página do modelo e Home]
    HM --> SITE
```

O site não precisa de invalidação: a vitrine, a página do modelo e a Home leem o catálogo a cada visita (E3).

---

## Code Reuse Analysis

### Existing Components to Leverage

| Component | Location | How to Use |
| --- | --- | --- |
| `exigirEquipe` | `src/lib/admin/equipe.ts` | Primeira linha de cada página e ação; `papel` decide o que a recepção vê |
| `createClient` (servidor) | `src/lib/supabase/server.ts` | Leituras, gravações e envio ao Storage com a sessão (RLS) |
| `prazoDoBanco`, `ehUuid` e a volta à última página | `src/lib/admin/agenda/leitura.ts` | Os dois primeiros vão para `src/lib/admin/banco.ts`, usado pelo E8 e pelo E9 |
| `Aviso`, `BotaoEnviar`, `estilos` | `src/components/admin/agenda/` | Sobem para `src/components/admin/`, sem mudar o desenho |
| `conversa` | `src/lib/admin/agenda/contato.ts` | Sobe para `src/lib/admin/contato.ts` e ganha a máscara com os 4 últimos dígitos |
| `findForbiddenTerms` | `src/lib/compliance/forbidden-terms.ts` | Recusa e posição do trecho destacado |
| `TextField`, `CheckboxField`, `Button` | `src/components/ui/` | Formulários |
| `localDate`, `localWeekday`, `localToUtc` | `src/lib/booking/timezone.ts` | Data dos leads e começo da semana |
| `criarConta`, `entrar`, `medidas` | `e2e/` | Conta de equipe, axe, 18 px e 44 px |

### Integration Points

| System | Integration Method |
| --- | --- |
| Vitrine pública (E3) | `src/lib/catalog/` passa a entender foto do Storage; as fotos atuais em `public/` seguem como estão |
| Storage | Bucket `media` e políticas da 0010, que já deixam só o admin gravar |
| `audit_log` (E4) | O trigger de `hearing_aid_models` já registra quem fez e a mudança |

---

## Components

### `modelo`

- **Purpose**: Ler e validar o formulário, gerar o endereço e achar termos proibidos.
- **Location**: `src/lib/admin/vitrine/modelo.ts`
- **Interfaces**: `lerModelo(formData)`, `validarModelo(valores)` → `{ ok, dados } | { ok: false, erros }`, `enderecoDoModelo(nome)`, `LIMITES`

### `termos`

- **Purpose**: Partir um texto em trechos, com o termo proibido marcado para o destaque.
- **Location**: `src/lib/admin/vitrine/termos.ts`
- **Interfaces**: `trechosProibidos(texto)` → `null | { texto, proibido }[]`

### `foto`

- **Purpose**: Conferir o arquivo pelo conteúdo e gerar o WebP publicado.
- **Location**: `src/lib/admin/vitrine/foto.ts`
- **Interfaces**: `prepararFoto(arquivo)` → `{ ok, webp } | { ok: false }`, `validarDescricao(texto)`

### `fotos` do catálogo

- **Purpose**: Uma só regra para o endereço da foto, hoje repetida em `models.ts` e `featured.ts`.
- **Location**: `src/lib/catalog/fotos.ts`
- **Interfaces**: `enderecoDaFoto(storagePath)`: `media/...` vira o endereço público do Storage; o resto segue como hoje

### `leads`

- **Purpose**: Rótulo de status, origem e começo da semana.
- **Location**: `src/lib/admin/leads/lead.ts`
- **Interfaces**: `origemDoLead(source, utm)`, `ROTULO_LEAD`, `inicioDaSemana(agora)`

### `leitura`

- **Location**: `src/lib/admin/vitrine/leitura.ts` e `src/lib/admin/leads/leitura.ts`
- **Interfaces**: `listarModelos()`, `lerModeloGravado(id)`, `listarApps()`; `listarLeads(pagina)` → `{ linhas, total, pagina }`, `contarNovosDaSemana(agora)`

### Ações

- **Location**: `src/lib/admin/vitrine/acoes.ts` (`"use server"`), com a lógica testável em `salvar-modelo.ts`, `mostrar.ts` e `fotos.ts`
- **Interfaces**: `salvarModeloAction`, `mostrarAction`, `ocultarAction`, `enviarFotoAction`, `salvarDescricaoAction`, `removerFotoAction`

### Telas

- **Location**: `src/app/admin/(painel)/vitrine/page.tsx`, `vitrine/novo/page.tsx`, `vitrine/[id]/page.tsx`, `leads/page.tsx`
- **Componentes**: `ListaModelos`, `FormModelo`, `TermoDestacado`, `MostrarNoSite`, `FotosDoModelo`, `FormFoto` em `src/components/admin/vitrine/`; `ListaLeads` em `src/components/admin/leads/`

---

## Data Models

Duas migrations, sem tabela nem coluna nova.

**`0031_fotos_do_modelo.sql`**

- Trigger em `hearing_aid_models`: recusa (`check_violation`) ativar um modelo sem foto.
- Trigger em `hearing_aid_media`: trava a linha do modelo, recusa a nona foto e recusa tirar a última foto de um modelo ativo.
- Como na 0029, valem para toda sessão do painel; ficam de fora `service_role` e `postgres` (seed, migrations e limpeza).

**`0032_save_model.sql`**

- `save_model(p_id uuid, p_version timestamptz, p_data jsonb, p_apps uuid[])`, `security invoker`, só admin. Com `p_version` nulo, cria: oculto, no fim da ordem, com o `id` que veio do formulário; o mesmo `id` de novo não cria outro. Com `p_version`, atualiza só se `updated_at` ainda for o que a tela mostrava, sem tocar em endereço, ordem, destaque nem ativo. Os apps marcados trocam os gravados na mesma transação.

**Fotos**: arquivo em `vitrine/<id do modelo>/<id da foto>.webp` no bucket `media`; `storage_path` guarda `media/vitrine/...`. As fotos do seed continuam em `public/` e nunca são apagadas pelo painel, só desligadas do modelo.

---

## Error Handling Strategy

| Error Scenario | Handling | User Impact |
| --- | --- | --- |
| Termo proibido | Nada gravado; o formulário volta com o texto e o trecho destacado | "Este termo não pode aparecer no site. Troque para salvar." |
| Modelo mudou em outra janela | `save_model` não acha a versão | "Este modelo mudou enquanto você editava. Recarregue a página para ver a versão atual." |
| Endereço repetido | `unique_violation` do `slug` | "Já existe um modelo com este nome." |
| Storage recusa o arquivo | A linha da foto não é criada | "Não foi possível enviar a foto. Tente de novo." |
| Banco recusa a linha depois do envio | O arquivo enviado é apagado | A mesma mensagem |
| Arquivo não apaga ao remover a foto | A foto já saiu do modelo; a falha vai para o log do servidor | "Foto removida." |
| Foto enviada duas vezes | O `id` da foto vem do formulário; o segundo envio não cria outra | Uma foto só |
| Banco fora ao abrir | A página abre sem a lista | "Não foi possível carregar. Tente de novo." |
| Banco fora ao salvar | Nada gravado; o formulário volta com o que foi digitado | "Não foi possível salvar. Tente de novo." |

---

## Risks & Concerns

| Concern | Location | Impact | Mitigation |
| --- | --- | --- | --- |
| Limite de 1 MB por envio no Next | `next.config.ts` | Foto de 2 MB falharia | `serverActions.bodySizeLimit` em 4,4 MB: cabe a foto de 4 MB e fica abaixo do corte da Vercel |
| Arquivo acima do limite do servidor | Envio da foto | O servidor corta antes do nosso código | O navegador confere o tamanho antes de enviar e mostra a mensagem do spec; sem JavaScript, um arquivo acima de 4,4 MB recebe a página de erro do servidor, e nada é gravado |
| O `next/image` não aceita endereço local | `next.config.ts` | As fotos do Storage não abririam no teste | Libera só o endereço do Supabase configurado; o acesso a endereço local só liga quando ele é `127.0.0.1` ou `localhost` |
| O cadastro muda a vitrine que outros testes conferem | `e2e/` | Testes instáveis | Projeto próprio do Playwright, em série, depois dos outros; cada teste apaga o modelo que criou |
| Modelo com destaque oculto conta nos 3 destaques | `0002_catalogo.sql` | Nenhum na Etapa 1 | Fica como está (VL-02, AC 15); a Etapa 2 trata os destaques |

---

## Tech Decisions

| Decision | Choice | Rationale |
| --- | --- | --- |
| Preparar a foto | `sharp`, já instalado pelo Next, declarado no `package.json` | Confere o conteúdo de verdade, reduz para até 1600 px (o tamanho das fotos atuais), converte para WebP e tira local e câmera, sem mudar a cor |
| Envio da foto | Server Action, não envio direto ao Storage | Funciona sem JavaScript, e o arquivo é conferido antes de ficar público |
| Regras das fotos no banco | Triggers | Dois envios ao mesmo tempo não passam de 8 nem tiram as duas últimas fotos |
| Termo proibido | Conferido no servidor, em todo campo de texto e em cada linha de "Recursos" e "Cores" | A lista é uma só, em TypeScript (CLAUDE.md); não há cópia no banco |
| "Recursos" e "Cores" | Um por linha numa caixa de texto | Funciona sem JavaScript |
| Mostrar e ocultar | Botão próprio, fora do formulário dos textos | Um clique não grava texto pela metade |
