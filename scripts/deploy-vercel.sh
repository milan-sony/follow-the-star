#!/usr/bin/env bash
# Deploy the last COMMITTED version to Vercel production.
#
# Uploads a clean `git archive` of HEAD, never the working folder, so .env.local, .venv-tts,
# voice-samples and other local-only files can't reach Vercel. Uncommitted edits are NOT deployed.
#
# Needs: `npx vercel login` once on this computer. Settings (keys) live in the Vercel project and
# are not touched here: manage them with `npx vercel env ...` or the Vercel dashboard.
set -euo pipefail

PROJECT="${VERCEL_PROJECT:-follow-the-star}"
ROOT="$(git rev-parse --show-toplevel)"
cd "$ROOT"

if [ -n "$(git status --porcelain)" ]; then
  echo "Note: you have uncommitted changes; they will NOT be deployed (only commit $(git rev-parse --short HEAD))."
fi

OUT="$(mktemp -d)"
trap 'rm -rf "$OUT"' EXIT
git archive HEAD | tar -x -C "$OUT"
printf '.env*.local\n.vercel\n' > "$OUT/.vercelignore"

cd "$OUT"
npx --yes vercel@latest link --yes --project "$PROJECT" >/dev/null
rm -f .env.local # link may write a Vercel token here; never upload it
npx --yes vercel@latest deploy --prod --yes
