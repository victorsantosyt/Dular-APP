#!/usr/bin/env bash
# Proteção temporária de recuperação. O backend restaurado já está publicado:
# não abra conexão com banco nem execute a janela de checkout num rebuild inútil.
set -euo pipefail
root="$(git rev-parse --show-toplevel)" || exit 1
fingerprint="$(git -C "$root" ls-tree -r HEAD -- web | grep -vE '[[:space:]]web/(vercel\.json|scripts/recovery-build-guard\.sh)$' | sha256sum | cut -c1-64)" || exit 1
baseline="1ec8d66d71b3ff20ed004ea9cc974382243add6caf70f4b475a6bf024749c734"
case "${1:-}" in
  ignore) test "$fingerprint" = "$baseline" ;;
  build)
    if [ "$fingerprint" = "$baseline" ]; then
      echo "Backend ja restaurado; build bloqueado para preservar banco e pagamentos"
      exit 1
    fi
    exec bash "$root/web/scripts/vercel-build.sh"
    ;;
  *) exit 2 ;;
esac
