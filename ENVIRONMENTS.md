# Test vs. Production Environment Guide

This project keeps **Test (Staging)** and **Production** data completely separate across Supabase, Vercel, Xendit, and Resend while sharing the exact same schema (`supabase/migrations/`) and Edge Functions (`supabase/functions/`).

## 1. Create Two Supabase Projects

1. Create **`store-test`** and **`store-prod`** in Supabase.
2. Copy each project's **Project URL**, **Publishable/Anon Key**, and **Project Ref**.
3. Set Edge Function secrets independently in each project (`supabase secrets set ...`):
   - `APP_URL` (`https://staging.yourdomain.com` on Test; `https://yourdomain.com` on Prod)
   - `SELLER_ADMIN_EMAIL`
   - `XENDIT_SECRET_KEY` (`xnd_development_...` on Test; `xnd_production_...` on Prod)
   - `XENDIT_CALLBACK_TOKEN` (separate token per environment)
   - `RESEND_API_KEY` & `RESEND_FROM_EMAIL`
4. In Xendit Dashboard, point **Test Mode** webhooks to `https://<test-ref>.supabase.co/functions/v1/xendit-webhook` and **Live Mode** webhooks to `https://<prod-ref>.supabase.co/functions/v1/xendit-webhook`.

## 2. Local Development

- Copy `.env.example` → `.env.local` and point it at **`store-test`** only.
- Optional: copy `.env.test.example` → `.env.test` and run `bun run dev:test`.
- Non-production builds display a `TEST ENV` or `LOCAL` badge in the navbar and admin dashboard header; `VITE_APP_ENV=production` hides the badge automatically.

## 3. Deploying Schema & Functions

```bash
export SUPABASE_TEST_PROJECT_REF=your_test_ref
export SUPABASE_PROD_PROJECT_REF=your_prod_ref

# Push migrations + all Edge Functions to Test
bun run supabase:deploy:test

# Optional: seed sample listings into Test ONLY (never run on Prod)
bun run supabase:seed:test

# Promote the exact same migrations + Edge Functions to Production
bun run supabase:deploy:prod
```

For automated deploys via `.github/workflows/deploy-supabase.yml`, add `SUPABASE_ACCESS_TOKEN`, `SUPABASE_TEST_PROJECT_REF`, and `SUPABASE_PROD_PROJECT_REF` to GitHub Repository Secrets (`staging` deploys to Test; `main` deploys to Production).

## 4. Vercel Frontend Environments

In **Vercel → Project Settings → Environment Variables**:
- **Preview** (e.g., `staging` branch): set `VITE_APP_ENV=test` + `store-test` keys.
- **Production** (`main` branch): set `VITE_APP_ENV=production` + `store-prod` keys.
