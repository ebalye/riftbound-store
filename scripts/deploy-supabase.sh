#!/usr/bin/env bash
set -euo pipefail

TARGET="${1:-}"
AUTO_YES="${2:-}"

if [[ "$TARGET" != "test" && "$TARGET" != "prod" ]]; then
  echo "Usage: bash scripts/deploy-supabase.sh <test|prod> [--yes]"
  exit 1
fi

if [[ "$TARGET" == "test" ]]; then
  PROJECT_REF="${SUPABASE_TEST_PROJECT_REF:-}"
  VAR_NAME="SUPABASE_TEST_PROJECT_REF"
else
  PROJECT_REF="${SUPABASE_PROD_PROJECT_REF:-}"
  VAR_NAME="SUPABASE_PROD_PROJECT_REF"
fi

if [[ -z "$PROJECT_REF" ]]; then
  echo "Error: $VAR_NAME is not set."
  echo "Export it first, e.g.: export $VAR_NAME=your_project_ref"
  exit 1
fi

if [[ "$TARGET" == "prod" && "$AUTO_YES" != "--yes" ]]; then
  read -r -p "Deploy migrations and Edge Functions to PRODUCTION ($PROJECT_REF)? [y/N] " confirm
  if [[ ! "$confirm" =~ ^[Yy]$ ]]; then
    echo "Aborted."
    exit 0
  fi
fi

echo "Linking Supabase project ($TARGET: $PROJECT_REF)..."
supabase link --project-ref "$PROJECT_REF"

echo "Pushing database migrations..."
supabase db push

FUNCTIONS=(
  checkout
  verify-checkout
  xendit-webhook
  send-order-confirmation
  send-order-shipped
)

for fn in "${FUNCTIONS[@]}"; do
  echo "Deploying Edge Function: $fn"
  supabase functions deploy "$fn"
done

echo "Done deploying Supabase ($TARGET)."
