#!/bin/sh
# Imprime as variáveis de teste para o `pnpm build` do job `build` do CI (E0b, CI-01); o
# job as grava com `sh scripts/ci-env-build.sh > .env.local`. Nenhuma abre nada: endereços
# locais, chaves fictícias e segredos gerados na hora. O build da Vercel usa as variáveis do
# projeto. O script não grava arquivo nenhum, para não apagar um `.env.local` de verdade.
set -eu
cat <<VARS
NEXT_PUBLIC_SITE_URL=http://localhost:3100
NEXT_PUBLIC_SUPABASE_URL=http://127.0.0.1:54321
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_ci_build_sem_acesso
SUPABASE_SERVICE_ROLE_KEY=ci-build-sem-acesso
BOOKING_TOKEN_SECRET=$(openssl rand -hex 32)
EMAIL_FROM="Plenitude Centro Auditivo <nao-responda@plenitudecentroauditivo.com.br>"
CRON_SECRET=$(openssl rand -hex 32)
VARS
