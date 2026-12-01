# Deployment Guide — Karl Evalle (`riftbound-store`)

Follow this step-by-step guide to deploy **two isolated environments** — **Test (Staging)** and **Production** — with completely separate databases, user accounts, stock levels, Xendit keys, and order emails.

---

## Architecture & Prerequisites

```mermaid
flowchart LR
  Dev["Local Dev (.env.local)"] -->|"git push staging"| GHStaging["GitHub: staging"]
  GHStaging -->|"Vercel Preview Deploy"| VStaging["Staging Site (TEST ENV badge)"]
  GHStaging -->|"GitHub Action"| SBTest["Supabase: store-test"]
  VStaging --> SBTest
  SBTest <--> XTest["Xendit Test Mode"]

  GHStaging -->|"PR -> main"| GHMain["GitHub: main"]
  GHMain -->|"Vercel Production Deploy"| VProd["Live Production Site"]
  GHMain -->|"GitHub Action"| SBProd["Supabase: store-prod"]
  VProd --> SBProd
  SBProd <--> XLive["Xendit Live Mode"]
```

### Required Accounts & Tools
- **GitHub** repository: `ebalye/riftbound-store`
- **Vercel** account (Hobby / Free tier works)
- **Supabase** account (Free tier includes **2 active projects** — one for Test, one for Prod)
- **Xendit** account (includes Test Mode and Live Mode in one account)
- **Resend** account (free tier for transactional order emails)
- Local CLIs:
  ```bash
  # Install Supabase CLI on macOS if not installed
  brew install supabase/tap/supabase

  # Log in to Supabase CLI
  supabase login
  ```

---

## Step 1 — Prepare the Repository

### 1.1 Add `vercel.json` (Required for React Router & Checkout Callbacks)
This app is a Single Page Application using `BrowserRouter`. Without a rewrite rule, refreshing `/catalog`, `/deckbuilder`, `/checkout/success`, or `/auth/callback` on Vercel returns **404 Not Found**.

Create `vercel.json` at the repository root:

```json
{
  "$schema": "https://openapi.vercel.sh/vercel.json",
  "rewrites": [
    {
      "source": "/((?!assets/).*)",
      "destination": "/index.html"
    }
  ],
  "headers": [
    {
      "source": "/assets/(.*)",
      "headers": [
        {
          "key": "Cache-Control",
          "value": "public, max-age=31536000, immutable"
        }
      ]
    },
    {
      "source": "/(.*)",
      "headers": [
        {
          "key": "X-Content-Type-Options",
          "value": "nosniff"
        },
        {
          "key": "Referrer-Policy",
          "value": "strict-origin-when-cross-origin"
        }
      ]
    }
  ]
}
```

### 1.2 Create the `staging` Branch
Push a `staging` branch so Vercel and GitHub Actions have a dedicated Test/Staging target separate from `main`:

```bash
git checkout -b staging
git push -u origin staging
git checkout main
```

---

## Step 2 — Set Up Supabase (Test & Production Projects)

### 2.1 Create Two Projects
In the [Supabase Dashboard](https://supabase.com/dashboard):
1. Create **`store-test`** (for local development & Vercel `staging` previews).
2. Create **`store-prod`** (for live customers on Vercel `main`).

For **each** project, open **Project Settings → General / API** and copy:
- **Project Ref** (e.g., `abcdefghijklmno`)
- **Project URL** (`https://<ref>.supabase.co`)
- **Publishable / Anon Key**

### 2.2 Configure Authentication URLs
In **each** project, go to **Authentication → URL Configuration** so login and magic links redirect back to the right site:

| Setting | `store-test` (Test / Staging) | `store-prod` (Production) |
| --- | --- | --- |
| **Site URL** | `https://staging.yourdomain.com` *(or your Vercel staging URL)* | `https://yourdomain.com` *(or your Vercel prod URL)* |
| **Redirect URLs** | `http://localhost:5173/**`<br>`https://*.vercel.app/auth/callback`<br>`https://staging.yourdomain.com/auth/callback` | `https://yourdomain.com/auth/callback`<br>`https://*.yourdomain.com/auth/callback` |

### 2.3 Set Edge Function Secrets
Run these commands **separately** for Test and Production (replace the placeholders with each environment's actual values):

#### Test (`store-test`)
```bash
supabase link --project-ref <TEST_PROJECT_REF>

supabase secrets set \
  APP_URL="https://staging.yourdomain.com" \
  SELLER_ADMIN_EMAIL="your-admin-email@example.com" \
  XENDIT_SECRET_KEY="xnd_development_..." \
  XENDIT_CALLBACK_TOKEN="<generate-a-random-test-token>" \
  RESEND_API_KEY="re_..." \
  RESEND_FROM_EMAIL="Karl Evalle Store <onboarding@resend.dev>"
```

#### Production (`store-prod`)
```bash
supabase link --project-ref <PROD_PROJECT_REF>

supabase secrets set \
  APP_URL="https://yourdomain.com" \
  SELLER_ADMIN_EMAIL="your-admin-email@example.com" \
  XENDIT_SECRET_KEY="xnd_production_..." \
  XENDIT_CALLBACK_TOKEN="<generate-a-different-prod-token>" \
  RESEND_API_KEY="re_..." \
  RESEND_FROM_EMAIL="Karl Evalle Store <orders@yourdomain.com>"
```

> **Tip:** Generate unique callback tokens per environment with `openssl rand -hex 24`.

### 2.4 Push Database Migrations & Edge Functions
Export both project refs and use the deployment script in `package.json`:

```bash
export SUPABASE_TEST_PROJECT_REF="<TEST_PROJECT_REF>"
export SUPABASE_PROD_PROJECT_REF="<PROD_PROJECT_REF>"

# 1. Push migrations + all 5 Edge Functions to Test
bun run supabase:deploy:test

# 2. Optional: Seed sample card listings into Test ONLY (never run on Prod)
bun run supabase:seed:test

# 3. Push the same migrations + Edge Functions to Production
bun run supabase:deploy:prod
```

---

## Step 3 — Wire Up Xendit & Resend

### 3.1 Xendit Webhooks
In the **Xendit Dashboard → Settings → Developers → Webhooks**:
1. Switch to **Test Mode**:
   - **Invoices Paid / Expired URL**: `https://<TEST_PROJECT_REF>.supabase.co/functions/v1/xendit-webhook`
   - Set **Callback Verification Token** to your **Test** `XENDIT_CALLBACK_TOKEN`.
2. Switch to **Live Mode**:
   - **Invoices Paid / Expired URL**: `https://<PROD_PROJECT_REF>.supabase.co/functions/v1/xendit-webhook`
   - Set **Callback Verification Token** to your **Production** `XENDIT_CALLBACK_TOKEN`.

### 3.2 Resend Email Domain
- **Test**: `onboarding@resend.dev` works out of the box (delivers to your Resend account email).
- **Production**: Add and verify your sending domain (`yourdomain.com`) in **Resend → Domains**, then set `RESEND_FROM_EMAIL` on `store-prod` to an address on that domain (e.g., `orders@yourdomain.com`).

---

## Step 4 — Deploy the Frontend to Vercel

1. Open [Vercel Dashboard](https://vercel.com/new) and import **`ebalye/riftbound-store`**.
2. Confirm build settings (Vercel auto-detects these from `package.json`):
   - **Framework Preset**: `Vite`
   - **Install Command**: `bun install`
   - **Build Command**: `bun run build`
   - **Output Directory**: `dist`
3. Before clicking **Deploy** (or right after under **Project Settings → Environment Variables**), configure **Preview** and **Production** separately:

| Variable | **Preview** (`staging` & PRs) | **Production** (`main`) |
| --- | --- | --- |
| `VITE_APP_ENV` | `test` | `production` |
| `VITE_APP_URL` | `https://staging.yourdomain.com` *(or Vercel preview URL)* | `https://yourdomain.com` |
| `VITE_SUPABASE_URL` | `https://<TEST_PROJECT_REF>.supabase.co` | `https://<PROD_PROJECT_REF>.supabase.co` |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | `<TEST_ANON_OR_PUBLISHABLE_KEY>` | `<PROD_ANON_OR_PUBLISHABLE_KEY>` |
| `VITE_SELLER_ADMIN_EMAIL` | `your-admin-email@example.com` | `your-admin-email@example.com` |
| `VITE_FEATURE_XENDIT` | `false` *(set `true` once Xendit is ready)* | `false` *(set `true` once Xendit Live is ready)* |
| `VITE_FEATURE_META` | `false` *(set `true` after Meta Hub overhaul)* | `false` *(set `true` after Meta Hub overhaul)* |

> **Feature Locks Note:** Both Xendit checkout (`VITE_FEATURE_XENDIT` + Supabase `FEATURE_XENDIT_ENABLED`) and Meta Hub (`VITE_FEATURE_META`) default to locked (`false`) when omitted. Bank Transfer checkout remains active in the meantime; flip those flags to `true` per environment when ready.

4. *(Optional)* Attach custom domains under **Project Settings → Domains**:
   - `yourdomain.com` → Git Branch: **`main`** (Production)
   - `staging.yourdomain.com` → Git Branch: **`staging`** (Preview)
   - If you add custom domains after deploying, update `VITE_APP_URL`, Supabase `APP_URL`, and Supabase **Redirect URLs** to match, then redeploy Vercel.

---

## Step 5 — Enable Automatic Supabase Deploys via GitHub Actions

Your repo already includes `.github/workflows/deploy-supabase.yml`, which automatically pushes migrations and Edge Functions whenever `supabase/` changes land on `staging` (Test) or `main` (Prod).

In **GitHub → Repository → Settings → Secrets and variables → Actions**, add:
- `SUPABASE_ACCESS_TOKEN` *(generate in Supabase Account → Access Tokens)*
- `SUPABASE_TEST_PROJECT_REF`
- `SUPABASE_PROD_PROJECT_REF`

---

## Step 6 — Day-to-Day Release Workflow

1. **Develop locally** against **`store-test`** using `.env.local` (`bun run dev` or `bun run dev:test`).
2. **Test on Staging**:
   ```bash
   git push origin staging
   ```
   - GitHub Actions pushes any new migrations/functions to `store-test`.
   - Vercel deploys the Staging preview with `VITE_APP_ENV=test`.
3. **Promote to Production**:
   - Open a Pull Request from `staging` → `main` and merge it.
   - GitHub Actions pushes the verified migrations/functions to `store-prod`.
   - Vercel builds and deploys `main` with `VITE_APP_ENV=production`.

---

## Step 7 — Post-Deploy Verification & Troubleshooting

### Verification Checklist
- [ ] **SPA Deep Links**: Open `/catalog`, `/deckbuilder`, `/meta`, and `/auth/callback` directly and press refresh — every route returns `200 OK` (no 404).
- [ ] **Environment Badge**: Confirm the amber `TEST ENV` pill appears in the navbar on Staging and is **hidden** on Production.
- [ ] **Auth Flow**: Sign up / sign in on Staging and Production and verify `/auth/callback` completes cleanly.
- [ ] **Test Checkout**: Add a seeded card on Staging → pay via Xendit Test Mode → confirm redirect to `/checkout/success`, order marked paid by `xendit-webhook`, stock decremented, and order email sent.
- [ ] **Admin Access**: Sign in at `/dashboard/login` on Production with `VITE_SELLER_ADMIN_EMAIL`, and create your first real inventory listing.
- [ ] **Mobile Camera Scanner**: Open Deckbuilder / Card Scanner over `https://` on a phone and verify camera permission works (HTTPS enabled).

### Common Issues

| Symptom | Likely Cause | Fix |
| --- | --- | --- |
| **404 on page refresh or `/checkout/success`** | Missing `vercel.json` SPA rewrite | Add `vercel.json` from Step 1.1 and redeploy |
| **Supabase login redirects to `localhost`** | Site URL / Redirect URLs missing or `redirectTo` mismatch | Update **Authentication → URL Configuration** in that Supabase project |
| **Xendit returns to `localhost` after payment** | `APP_URL` Edge Function secret still points to localhost | Run `supabase secrets set APP_URL="https://..."` on the right project |
| **Orders stay `awaiting_payment` after Xendit payment** | Webhook URL or `XENDIT_CALLBACK_TOKEN` mismatch | Match webhook URL + callback token in Xendit (Test vs. Live) with Supabase secrets |
| **Emails fail in Production** | Using `onboarding@resend.dev` for external recipients | Verify your custom domain in Resend and update `RESEND_FROM_EMAIL` |
| **Camera scanner blocked** | Accessing site over plain `http://` on LAN | Use the `https://` Vercel URL |
