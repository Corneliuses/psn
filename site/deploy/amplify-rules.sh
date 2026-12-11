#!/usr/bin/env bash
#
# Apply site/amplify-rules.json as the Amplify app's custom rewrite rules.
#
# Why: the site is a single-page app, so every route (/help, /dad,
# /together/<slug>, …) must be served index.html with a 200. The rules live in
# the Amplify app, not in the build output, so they are kept here and applied
# by this script rather than edited by hand in the console. The rule rewrites
# any path without a file extension (or with one that is not a static asset)
# to /index.html with status 200; real files such as /icon.svg are served as
# themselves, and a missing one is a real 404. site/src/amplify-rules.test.ts
# checks the pattern against every app route and every file in site/public.
#
# Idempotent: does nothing when the app already has exactly these rules.
# Rules take effect without a rebuild.
#
# Usage (from anywhere in the repo):
#
#   AWS_REGION=us-west-1 site/deploy/amplify-rules.sh --amplify-app <appId> [--check <url>]
#
# --check <url>: after applying, request <url> (a deep link such as
# https://example.com/help) and fail unless it answers 200 without a redirect.
# Amplify can take a minute to pick up new rules, so it retries for ~2 minutes.
set -euo pipefail

AMPLIFY_APP_ID=""
CHECK_URL=""

while [ $# -gt 0 ]; do
  case "$1" in
    --amplify-app) AMPLIFY_APP_ID="$2"; shift 2 ;;
    --check) CHECK_URL="$2"; shift 2 ;;
    -h|--help) sed -n '2,23p' "$0"; exit 0 ;;
    *) echo "unknown argument: $1" >&2; exit 2 ;;
  esac
done

[ -n "$AMPLIFY_APP_ID" ] || { echo "--amplify-app <appId> is required" >&2; exit 2; }
REGION="${AWS_REGION:-${AWS_DEFAULT_REGION:-}}"
[ -n "$REGION" ] || { echo "AWS_REGION is not set" >&2; exit 2; }
export AWS_DEFAULT_REGION="$REGION"

RULES_FILE="$(cd "$(dirname "$0")/.." && pwd)/amplify-rules.json"
WANT="$(jq -S -c . "$RULES_FILE")"
HAVE="$(aws amplify get-app --app-id "$AMPLIFY_APP_ID" --query 'app.customRules' --output json | jq -S -c '. // []')"

if [ "$WANT" = "$HAVE" ]; then
  echo "Amplify app $AMPLIFY_APP_ID already has the rules in $RULES_FILE"
else
  echo "Replacing Amplify app $AMPLIFY_APP_ID custom rules"
  echo "  was: $HAVE"
  echo "  now: $WANT"
  aws amplify update-app --app-id "$AMPLIFY_APP_ID" --custom-rules "file://$RULES_FILE" >/dev/null
fi

if [ -n "$CHECK_URL" ]; then
  for attempt in $(seq 1 12); do
    STATUS="$(curl -sS -o /dev/null -w '%{http_code}' "$CHECK_URL" || true)"
    if [ "$STATUS" = "200" ]; then
      echo "$CHECK_URL answers 200"
      exit 0
    fi
    echo "$CHECK_URL answered $STATUS (attempt $attempt/12), waiting for the rules to propagate"
    sleep 10
  done
  echo "$CHECK_URL never answered 200" >&2
  exit 1
fi
