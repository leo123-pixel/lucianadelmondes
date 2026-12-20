#!/bin/sh
# Prova de E0b (C1): o build passa num ambiente vazio só com o que `ci-env-build.sh`
# imprime, e o que ele imprime são exatamente as 7 variáveis de CI-01 AC 1. Rode com
# `env -i PATH="$PATH" HOME="$HOME" sh scripts/ci-env-build.check.sh`. Um `.env.local` que
# já exista é guardado antes e devolvido no fim, aconteça o que acontecer.
set -eu
cd "$(dirname "$0")/.."

esperadas="BOOKING_TOKEN_SECRET CRON_SECRET EMAIL_FROM NEXT_PUBLIC_SITE_URL NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY NEXT_PUBLIC_SUPABASE_URL SUPABASE_SERVICE_ROLE_KEY"
chaves=$(sh scripts/ci-env-build.sh | sed -n 's/^\([A-Z_][A-Z0-9_]*\)=.*/\1/p' | sort | tr '\n' ' ' | sed 's/ $//')
if [ "$chaves" != "$esperadas" ]; then
  echo "chaves impressas: $chaves" >&2
  echo "chaves esperadas: $esperadas" >&2
  exit 1
fi
echo "as 7 variáveis de teste"

for nome in $esperadas; do
  if [ -n "$(printenv "$nome" || true)" ]; then
    echo "$nome veio do ambiente; rode sob env -i" >&2
    exit 1
  fi
done

guardado=""
if [ -e .env.local ]; then
  guardado=$(mktemp)
  cp .env.local "$guardado"
fi
devolver() {
  rm -f .env.local
  if [ -n "$guardado" ]; then mv "$guardado" .env.local; fi
}
trap devolver EXIT INT TERM

sh scripts/ci-env-build.sh > .env.local
pnpm build > /dev/null
echo "build ok sem variáveis do ambiente"
