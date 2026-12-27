#!/usr/bin/env bash
# Proteção do revert e do candidato admin-only. Não habilitar pelo rótulo production.
set -euo pipefail
root="$(git rev-parse --show-toplevel)" || exit 1
fingerprint="$(git -C "$root" ls-tree -r HEAD -- web | grep -vE '[[:space:]]web/(vercel\.json|scripts/recovery-build-guard\.sh)$' | sha256sum | cut -c1-64)" || exit 1
restored="1ec8d66d71b3ff20ed004ea9cc974382243add6caf70f4b475a6bf024749c734"
admin="a38b9162e1c017d582d9724010bb5ffd2e4815ffcca5d208c57a7578fd9a5754"
marker="${DULAR_ADMIN_ONLY_RELEASE_SHA:-}"
head="$(git -C "$root" rev-parse HEAD)" || exit 1
allowed() {
  [ "$fingerprint" = "$admin" ] && [ "${VERCEL_ENV:-}" = production ] &&
    [ "${VERCEL_PROJECT_ID:-}" = prj_jVWt8VChWLAl6WOSvu1oSYBLV8lv ] &&
    [ -n "$marker" ] && [ "$marker" = "$head" ] &&
    [ "${VERCEL_GIT_COMMIT_SHA:-}" = "$head" ]
}
case "${1:-}" in
  ignore)
    if [ "$fingerprint" = "$restored" ]; then exit 0; fi
    if [ "$fingerprint" = "$admin" ] || [ -n "$marker" ]; then
      if allowed; then exit 1; else exit 0; fi
    fi
    exit 1 ;;
  build)
    if [ "$fingerprint" = "$restored" ]; then
      echo 'Backend ja restaurado; build bloqueado para preservar banco e pagamentos'; exit 1
    fi
    if [ "$fingerprint" = "$admin" ] || [ -n "$marker" ]; then
      if ! allowed; then echo 'Admin-only: identidade ou autorizacao de build invalida; nenhum efeito'; exit 1; fi
      cd "$root/web"
      # Next/Prisma leem arquivos .env. Nao admitir qualquer arquivo real no build.
      for f in .env .env.local .env.production .env.production.local ../.env ../.env.local; do
        if [ -e "$f" ]; then echo 'Admin-only: arquivo de ambiente encontrado; build negado'; exit 1; fi
      done
      echo 'Admin-only: compilacao com ambiente descartavel; sem migrate, legacy checkout ou credenciais reais'
      exec env -i PATH="$PATH" HOME="$HOME" CI=1 NEXT_TELEMETRY_DISABLED=1 NODE_ENV=production \
        HTTPS_PROXY="${HTTPS_PROXY:-}" HTTP_PROXY="${HTTP_PROXY:-}" NO_PROXY="${NO_PROXY:-}" \
        https_proxy="${https_proxy:-}" http_proxy="${http_proxy:-}" no_proxy="${no_proxy:-}" \
        NEXT_PUBLIC_APP_URL="https://dular-three.vercel.app" \
        DATABASE_URL="postgresql://fixture:fixture@127.0.0.1:1/fixture" \
        JWT_SECRET="admin-build-fixture-only-not-a-runtime-secret" STRIPE_SECRET_KEY="sk_test_dummy_do_not_use" \
        npm run build
    fi
    exec bash "$root/web/scripts/vercel-build.sh" ;;
  *) exit 2 ;;
esac
