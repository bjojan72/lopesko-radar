#!/usr/bin/env bash
# Sikringspunkt før store endringer: kjører testene og setter et git-merke
# som vi kan gå tilbake til med én kommando. Bruk: npm run sikring -- forside-v2
set -euo pipefail
navn="${1:-endring}"
if [ -n "$(git status --porcelain)" ]; then
  echo "Stopp: det finnes ulagrede endringer. Lagre eller rydd før sikringspunktet." >&2
  exit 1
fi
npm test --silent >/dev/null || { echo "Stopp: testene feiler. Ingen store endringer på rødt." >&2; exit 1; }
merke="sikring/$(date +%Y-%m-%d)-${navn}"
git tag -a "$merke" -m "Sikringspunkt før: ${navn}"
git push -q origin "$merke"
echo "Sikringspunkt: $merke"
echo "Angre alt etterpå: git revert --no-edit ${merke}..HEAD && git push"
