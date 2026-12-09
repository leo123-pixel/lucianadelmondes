# E1 Design system Design

**Spec**: `.specs/features/e01-design-system/spec.md`
**Status**: Draft

---

## Architecture Overview

Tokens em CSS (Tailwind v4, `@theme` em `src/app/globals.css`). Componentes em `src/components/ui/` (primitivos) e `src/components/site/` (peças do site). Server Components por padrão; Client Components só para menu mobile, controle de fonte, faixa de queixas pausável e WhatsApp (evento).

A regra "ouro nunca como texto sobre off-white" é garantida por construção: `Section` define `data-surface="dark"` ou `"light"`, e os componentes usam o token semântico `--color-accent-text`, que vale ouro numa superfície escura e bronze numa clara. O utilitário cru `text-ouro` não é usado fora de `globals.css`; um teste e2e confere a cor renderizada.

```mermaid
graph TD
  G[globals.css: @theme + superfícies] --> S[Section data-surface]
  F[fonts.ts: next/font] --> L[app/layout.tsx]
  M[motion.css: reveal e keyframes] --> L
  S --> B[Button] & C[Card] & E[Eyebrow/FioDourado]
  Site[content/site.ts] --> ST[lib/settings.ts getPublicSettings]
  ST --> Footer & WA[WhatsAppButton] & Header
  T[lib/analytics/track.ts] --> WA
  Header --> Logo & FS[FontSizeToggle] & MM[MobileMenu]
  C --> CM[CardModelo]
  SB[SeloBeltone] --> Footer
  FT[lib/compliance/forbidden-terms.ts]
  DS[app/design-system/page.tsx] --> Header & Footer & B & C & CM & AU[Audiograma] & FQ[FaixaQueixas] & SB
```

---

## Code Reuse Analysis

### Existing Components to Leverage

| Component | Location | How to Use |
| --- | --- | --- |
| App, scripts e runners de E0 | `package.json`, `vitest.config.ts`, `playwright.config.ts` | Base de todos os testes |
| Validação de env | `src/env.ts` | Flag `ENABLE_DESIGN_SYSTEM` |

### Integration Points

| System | Integration Method |
| --- | --- |
| Banco (E4) | `getPublicSettings()` já tenta ler `public_settings` e cai em `content/site.ts`; E4 só cria a view |
| Analytics (E13) | `track()` grava em `window.dataLayer`; E13 liga GA4, Pixel e Ads depois do consentimento |

---

## Components

### Tokens (`src/app/globals.css`)
- **Purpose**: As 7 cores do Manual, espaços, raios, sombras, superfícies e escala tipográfica.
- **Interfaces**: classes `bg-grafite`, `bg-off-white`, `text-accent`, `font-display`, `font-body`, `font-ui`, `font-script`, `text-lead` (≥ 18 px).

### Fontes (`src/app/fonts.ts`)
- **Purpose**: `cinzel` (400), `cormorant` (400 e 500, normal e itálico: `next/font` combina pesos e estilos; o navegador só baixa a face que o texto usa), `jost` (400, 500), `italianno` (400), subset latin, `display: swap`.

### Movimento (`src/styles/motion.css`)
- **Purpose**: `.reveal` só anima dentro de `@supports (animation-timeline: view())` e de `@media (prefers-reduced-motion: no-preference)`; keyframes `ondas`, `orelha-flutua`, `faixa`, `desenha-curva`; regra global zera animação e transição com movimento reduzido.

### UI (`src/components/ui/`)
- `Button({ variant: "primary" | "outline" | "link", href?, children })`: renderiza `<a>` com `href`, senão `<button>`; altura mínima 44 px.
- `Section({ surface: "dark" | "light", children, id? })`.
- `Eyebrow({ children })` e `FioDourado()`.
- `Card({ tone: "light" | "dark" | "featured", children })`.
- `Assinatura({ children })`: Italianno, com `data-assinatura`.

### Site (`src/components/site/`)
- `Logo()`: logotipo textual (AD-019), trocável pelo arquivo oficial.
- `Header({ nav })`: ordem fixa da captura, CTA "Agendar avaliação" para `/agendar`, `FontSizeToggle`, `MobileMenu`.
- `MobileMenu({ items })`: client; diálogo com foco preso, Esc fecha, foco volta ao botão.
- `FontSizeToggle()`: client; alterna `data-font-scale="lg"` no `<html>` (112,5%) e grava em `localStorage`; `FontSizeScript` inline no `<head>` aplica antes da primeira pintura.
- `Footer({ settings })`: navegação, atendimento, redes, bloco Beltone separado, linha de identificação CFFa com flags.
- `WhatsAppButton({ message })`: client; `https://wa.me/5567991272015?text=<message>` e `track("whatsapp_click", { path })`.
- `Audiograma()`: SVG com eixo 250 a 8k Hz, `role="img"` e `aria-describedby`.
- `SeloBeltone()`: placeholder até a arte oficial (`docs/beltone/`).
- `CardModelo({ image, label, name, summary, slug })`: sem preço no tipo.
- `FaixaQueixas({ items })`: client; loop CSS, pausa em hover e foco.

### Lib
- `src/content/site.ts`: dados da clínica do PRD, `show_crfa: false`, `show_specialist_title: false`.
- `src/lib/settings.ts`: `getPublicSettings(fetcher?)`: tenta o banco, cai em `site.ts` em qualquer erro.
- `src/lib/analytics/track.ts`: `track(event, params)`.
- `src/lib/compliance/forbidden-terms.ts`: `FORBIDDEN_TERMS`, `ALLOWED_PHRASES`, `findForbiddenTerms(text)`; normaliza caixa e acento.
- `src/lib/design-system.ts`: `isDesignSystemEnabled(env)`.

---

## Error Handling Strategy

| Error Scenario | Handling | User Impact |
| --- | --- | --- |
| Banco indisponível ao ler `settings` | `getPublicSettings` devolve `site.ts` | Rodapé idêntico |
| JavaScript desligado | Links comuns no Header e no WhatsApp; menu mobile vira lista com `<details>` | Navegação funciona |
| Navegador sem `view()` | `.reveal` fica visível | Sem animação de entrada |

---

## Risks & Concerns

| Concern | Location (file:line) | Impact | Mitigation |
| --- | --- | --- | --- |
| Quatro famílias de fonte pesam no LCP | `src/app/fonts.ts` | Lighthouse < 90 | Só os pesos listados; `preload` só da Cinzel |
| Faixa de queixas em loop chama atenção de leitor de tela | `faixa-queixas.tsx` | Leitura repetida | Lista duplicada com `aria-hidden` na cópia |

---

## Tech Decisions (only non-obvious ones)

| Decision | Choice | Rationale |
| --- | --- | --- |
| Garantir a regra do ouro | Token semântico por superfície e teste de cor renderizada | Lint estático de classes não enxerga a superfície real |
| `/design-system` em produção | Flag `ENABLE_DESIGN_SYSTEM`, ligada só no Playwright e em desenvolvimento | O e2e roda contra o build de produção e precisa da página |
| Analytics antes da E13 | `window.dataLayer` | E13 conecta os provedores sem mudar os componentes |
