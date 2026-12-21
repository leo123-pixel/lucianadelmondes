#!/bin/sh
# Prova de E0b (C3): o job `build` terminou com sucesso no head atual do PR dado, em todas
# as execuções do CI (push e pull_request). Uso: sh scripts/ci-build-pr.check.sh <número>
set -eu
pr="$1"
repo="leo123-pixel/lucianadelmondes"
sha=$(gh api "repos/$repo/pulls/$pr" --jq .head.sha)
resultados=$(gh api "repos/$repo/commits/$sha/check-runs?check_name=build" \
  --jq '[.check_runs[] | "\(.status):\(.conclusion)"] | unique | join(",")')
if [ "$resultados" != "completed:success" ]; then
  echo "build do PR $pr em $sha: ${resultados:-sem execução}" >&2
  exit 1
fi
echo "build do PR verde no head"
