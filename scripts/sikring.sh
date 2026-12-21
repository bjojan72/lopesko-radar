#!/usr/bin/env bash
# Sikringspunkt før store endringer: kjører testene og skriver ned commit-en
# vi kan gå tilbake til, i docs/SIKRING.md. Bruk: npm run sikring -- forside-v2
set -euo pipefail
navn="${1:-endring}"
if [ -n "$(git status --porcelain)" ]; then
  echo "Stopp: det finnes ulagrede endringer. Lagre eller rydd før sikringspunktet." >&2
  exit 1
fi
npm test --silent >/dev/null || { echo "Stopp: testene feiler. Ingen store endringer på rødt." >&2; exit 1; }
punkt="$(git rev-parse --short HEAD)"
[ -f docs/SIKRING.md ] || printf '# Sikringspunkter\n\nHver linje er en commit vi kan gå tilbake til. Angre alt etter et punkt: `git revert --no-edit <commit>..HEAD` og push.\n\n' > docs/SIKRING.md
echo "- $(date +%Y-%m-%d) ${navn}: \`${punkt}\`" >> docs/SIKRING.md
git add docs/SIKRING.md
git commit -q -m "Sikringspunkt før: ${navn} (${punkt})"
git push -q origin HEAD
echo "Sikringspunkt: ${punkt} (${navn})"
echo "Angre alt etterpå: git revert --no-edit ${punkt}..HEAD && git push"
