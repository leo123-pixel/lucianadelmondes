#!/bin/sh
# Variáveis de teste para o `pnpm build` do job `build` do CI (E0b, CI-01). Nenhuma abre
# nada: endereços locais, chaves fictícias e segredos gerados na hora. O build da Vercel usa
# as variáveis do projeto; este arquivo só existe no CI.
set -eu
{
  echo "NEXT_PUBLIC_SITE_URL=http://localhost:3100"
  echo "NEXT_PUBLIC_SUPABASE_URL=http://127.0.0.1:54321"
  echo "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_ci_build_sem_acesso"
  echo "SUPABASE_SERVICE_ROLE_KEY=ci-build-sem-acesso"
  echo "BOOKING_TOKEN_SECRET=$(openssl rand -hex 32)"
  echo "EMAIL_FROM=Plenitude Centro Auditivo <nao-responda@plenitudecentroauditivo.com.br>"
  echo "CRON_SECRET=$(openssl rand -hex 32)"
} > .env.local
