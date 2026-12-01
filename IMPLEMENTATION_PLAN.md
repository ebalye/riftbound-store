# Riftbound Card Marketplace & Storefront — Implementation Plan

## Goal Description

Create a dedicated single-seller **Riftbound: League of Legends TCG** storefront and card catalog web application in `/Users/karlevalle/developer/riftbound-store` built with **React 19 (Vite + TypeScript + React Router)**, **Tailwind CSS v4**, a **new Supabase project** (Postgres + Email/Password & Google OAuth + RLS + Edge Functions), the **OpenRift Catalog API**, and **Xendit** (`PHP ₱` checkout supporting GCash, Maya, QRPH, Cards, and Bank Transfers).

The application delivers four core pillars:
1. **Main Storefront View (`/`)**: Showcases the cards you are currently selling with live stock counts, PHP (`₱`) pricing, card condition/finish badges, quick search & rune filtering, card detail preview, and Add-to-Cart functionality.
2. **Full Riftbound Card Catalog (`/catalog` & `/cards/:slug`)**: Browsable encyclopedia of all Riftbound cards from OpenRift with real-time search by **card name or description (rules/effect text)**, sorting by **Energy** or **Might** (asc/desc), and filtering by **Rune Type** (`Fury`, `Calm`, `Mind`, `Body`, `Chaos`, `Order`), plus live "In Stock" badges for cards you are selling.
3. **Shopify-Style Guest Checkout (`/checkout`)**: Clean two-column checkout layout modeled after Shopify's default form (Contact, Delivery/Shipping in PH, Shipping Method, Xendit Secure Payment box, Billing Address on the left; sticky itemized card summary + totals in `PHP ₱` on the right) backed by atomic stock reservation in Supabase and Xendit Invoice API v2 redirection + webhook synchronization via Supabase Edge Functions.
4. **Seller Dashboard (`/dashboard`)**: Protected admin portal to view all incoming orders, inspect the exact cards/quantities/conditions inside each order (pull-sheet style), update fulfillment & tracking status, and manage your card inventory directly from the OpenRift catalog.

---

## User Review Required

> [!IMPORTANT]
> **Environment Credentials Needed During Implementation**: To wire up live persistence and payments, we will configure `.env.local` (and `.env.example`) for the React Vite frontend and `supabase/functions/.env` for Supabase Edge Functions:
> - **Frontend (`.env.local`)**: `VITE_APP_URL`, `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, and `VITE_SELLER_ADMIN_EMAIL` (used for UI route gating; server-side RLS & Edge Functions also enforce admin authorization).
> - **Supabase Edge Functions (`supabase/functions/.env` & `supabase secrets set`)**:
>   - `SUPABASE_URL` & `SUPABASE_SERVICE_ROLE_KEY` (used server-side only for atomic guest checkout order creation & Xendit webhooks).
>   - `XENDIT_SECRET_KEY` (`xnd_development_...` for sandbox testing or `xnd_production_...`) and `XENDIT_CALLBACK_TOKEN` (for verifying `x-callback-token` on the `xendit-webhook` Edge Function).
>   - `SELLER_ADMIN_EMAIL` (your email address authorized to access `/dashboard` and mutate inventory/orders).

For local development before a public webhook tunnel is connected, `/checkout/success` will invoke the `verify-checkout` Supabase Edge Function to perform a server-side Xendit Invoice status verification (`GET /v2/invoices/{id}`) so completing a Xendit sandbox payment on `localhost` immediately marks the order as `paid` even without ngrok.

> [!NOTE]
> **Stock Reservation Strategy**: Placing an order atomically decrements `stock_quantity` inside a Postgres transaction (`create_order_and_reserve_stock`) so two buyers cannot buy the same last copy simultaneously. If a Xendit invoice expires (`EXPIRED`) or you cancel an order from the dashboard, `restore_order_stock` automatically returns the copies to active inventory.

---

## Architecture & Payment Flow

```mermaid
flowchart LR
    subgraph Client["React SPA (Vite + React Router)"]
        Store["Main Storefront (/)"]
        Catalog["Card Catalog (/catalog)"]
        Cart["Floating Cart Button & Drawer"]
        Checkout["Shopify Checkout (/checkout)"]
        Dash["Seller Dashboard (/dashboard)"]
    end

    subgraph External["External APIs"]
        OpenRift["OpenRift Catalog API"]
        Xendit["Xendit Invoices v2 (GCash / Maya / QRPH / Cards)"]
    end

    subgraph Backend["Supabase Edge Functions (Deno)"]
        CheckoutFn["POST /functions/v1/checkout"]
        VerifyFn["GET /functions/v1/verify-checkout"]
        WebhookFn["POST /functions/v1/xendit-webhook"]
    end

    subgraph DB["Supabase (Postgres + Auth + RLS)"]
        Listings[("store_listings")]
        Orders[("orders & order_items")]
    end

    Catalog --> OpenRift
    Store --> Listings
    Store --> Cart
    Catalog --> Cart
    Cart --> Checkout
    Checkout --> CheckoutFn
    CheckoutFn -->|"1. Reserve stock & create order"| Orders
    CheckoutFn -->|"2. Create PHP Invoice"| Xendit
    Xendit -->|"3a. Async Webhook (x-callback-token)"| WebhookFn
    Xendit -->|"3b. Redirect buyer"| VerifyFn
    WebhookFn --> Orders
    VerifyFn --> Orders
    Dash -->|"Authenticated via RLS"| Listings
    Dash -->|"Authenticated via RLS"| Orders
```

---

## Proposed Changes

### 1. Project Scaffolding & New Supabase Project Setup

Initialize a clean **React 19 + Vite + TypeScript + Tailwind CSS v4** project using Bun in `/Users/karlevalle/developer/riftbound-store`, install `react-router-dom`, `@supabase/supabase-js`, `lucide-react`, and `zod`, and initialize & link a **new Supabase project** via `bunx supabase` (pushing the initial schema migration and deploying Edge Functions once linked).

#### [NEW] `package.json`, `vite.config.ts`, & `index.html`
- Configure Vite with `@vitejs/plugin-react` and `@tailwindcss/vite` (Tailwind CSS v4).
- Configure `.env.example` documenting frontend Vite variables and Edge Function secrets:
  ```env
  # Frontend (Vite)
  VITE_APP_URL=http://localhost:5173
  VITE_SUPABASE_URL=https://your-project.supabase.co
  VITE_SUPABASE_ANON_KEY=your-anon-key
  VITE_SELLER_ADMIN_EMAIL=you@example.com

  # Supabase Edge Functions (supabase/functions/.env)
  APP_URL=http://localhost:5173
  SELLER_ADMIN_EMAIL=you@example.com
  XENDIT_SECRET_KEY=xnd_development_your_secret_key
  XENDIT_CALLBACK_TOKEN=your_webhook_verification_token
  ```

---

### 2. Database Schema & Atomic Stock RPCs (Supabase)

#### [NEW] `supabase/migrations/20261129000001_init_storefront.sql`
Defines the seller inventory table, guest-friendly orders & line items tables, Row-Level Security (RLS) policies, and transactional RPC functions for safe stock handling:

```sql
-- 1. Seller Card Inventory
create table public.store_listings (
  id uuid primary key default gen_random_uuid(),
  card_id text not null,
  card_slug text not null,
  card_name text not null,
  public_code text,
  set_id text,
  domains text[] not null default '{}',
  energy integer,
  might integer,
  rarity text,
  image_url text,
  condition text not null default 'Near Mint', -- Near Mint, Lightly Played, Moderately Played
  finish text not null default 'Non-Foil',     -- Non-Foil, Foil, Overnumbered, Signed
  price_php numeric(10, 2) not null check (price_php >= 0),
  compare_at_price_php numeric(10, 2),
  stock_quantity integer not null default 1 check (stock_quantity >= 0),
  is_active boolean not null default true,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (card_slug, condition, finish)
);

-- 2. Customer Orders (Shopify-style guest checkout + Xendit tracking)
create table public.orders (
  id uuid primary key default gen_random_uuid(),
  order_number text not null unique, -- e.g. RB-1001
  customer_email text not null,
  customer_phone text,
  marketing_opt_in boolean not null default false,
  delivery_method text not null,     -- 'standard_shipping' | 'same_day_rider' | 'local_pickup'
  shipping_address jsonb not null,   -- { firstName, lastName, address1, address2, city, province, postalCode, country, phone }
  billing_address jsonb not null,
  subtotal_php numeric(10, 2) not null,
  shipping_fee_php numeric(10, 2) not null default 0,
  total_php numeric(10, 2) not null,
  payment_status text not null default 'awaiting_payment', -- 'awaiting_payment' | 'paid' | 'expired' | 'refunded'
  fulfillment_status text not null default 'unfulfilled',  -- 'unfulfilled' | 'processing' | 'shipped' | 'completed' | 'cancelled'
  xendit_invoice_id text unique,
  xendit_invoice_url text,
  payment_channel text,              -- e.g. 'GCASH', 'MAYA', 'QRPH', 'CREDIT_CARD'
  paid_at timestamptz,
  tracking_number text,
  customer_note text,
  stock_restored boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 3. Order Line Items (Exact cards & quantities inside each order)
create table public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  listing_id uuid references public.store_listings(id) on delete set null,
  card_slug text not null,
  card_name text not null,
  public_code text,
  image_url text,
  condition text not null,
  finish text not null,
  quantity integer not null check (quantity > 0),
  unit_price_php numeric(10, 2) not null,
  line_total_php numeric(10, 2) not null
);
```

- **Postgres RPC `create_order_and_reserve_stock(p_order jsonb, p_items jsonb)`**: Locks the requested `store_listings` rows (`FOR UPDATE`), verifies `stock_quantity >= requested_qty` and `is_active = true`, computes server-verified line prices & totals (never trusting client prices), decrements `stock_quantity`, inserts the `orders` and `order_items` rows, and returns the created order ID and number.
- **Postgres RPC `restore_order_stock(p_order_id uuid)`**: Idempotently increments `stock_quantity` back on `store_listings` if `stock_restored = false` when an order expires or is cancelled.
- **RLS Policies**:
  - `store_listings`: Public `SELECT` where `is_active = true`; full CRUD restricted to the authenticated seller admin (`lower(auth.jwt() ->> 'email') = lower(current_setting('app.seller_admin_email', true))` or checked against an `admin_users` table).
  - `orders` & `order_items`: Authenticated seller admin `SELECT`/`UPDATE`; guest creation and webhook updates performed strictly through Supabase Edge Functions using the service-role client after Zod validation.

#### [NEW] `src/lib/supabase/client.ts` & `src/components/auth/ProtectedAdminRoute.tsx`
- Browser Supabase client (`createClient`) configured with `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` for storefront reads and admin session management.
- `<ProtectedAdminRoute>` React Router guard protecting `/dashboard/*` (checking the active Supabase session and verifying `user.email?.toLowerCase() === import.meta.env.VITE_SELLER_ADMIN_EMAIL?.toLowerCase()`, redirecting unauthenticated visitors to `/dashboard/login`).

---

### 3. OpenRift Card Catalog Client & Domain Utilities

#### [NEW] `src/types/catalog.ts` & `src/lib/openrift/client.ts`
- Typed client for `https://openrift.app/api/v1/catalog` and `https://openrift.app/media/cards/{imageId}-full.webp`.
- Enriches all cards with English primary printings, `description` (rules text / effect text), `flavorText`, `publicCode`, `domains` (`fury`, `calm`, `mind`, `body`, `chaos`, `order`), `energy`, `power`, `might`, and `imageUrl`.
- Implements client-side in-memory + `localStorage` TTL caching (stale-while-revalidate over hours) so navigating between `/`, `/catalog`, `/cards/:slug`, and `/dashboard/inventory` is instant without re-fetching 1,100+ cards.

#### [NEW] `src/components/icons/rune-icons.tsx` & `src/components/cards/card-rules-text.tsx`
- Vector SVG emblems and color tokens for all 6 Riftbound Rune types (`Fury`, `Calm`, `Mind`, `Body`, `Chaos`, `Order`), plus `Might` and `Energy` badges and formatted inline card rules text.

#### [NEW] `src/lib/catalog/filter-and-sort.ts`
Pure, testable filtering & sorting utility powering the catalog:
```ts
export type CatalogSortField = "name" | "energy" | "might";
export type SortDirection = "asc" | "desc";

export interface CatalogQueryState {
  search: string;          // Matches card.name OR card.description / card.effectText
  runes: RuneDomain[];     // Multi-select filter across the 6 rune types
  sortBy: CatalogSortField;
  sortDir: SortDirection;
  onlyForSale?: boolean;
}
```
- When sorting by `energy` or `might`, cards with `null` values (e.g., spells without `might`) are cleanly placed at the end of the sorted list in both `asc` and `desc` modes so numeric sorting stays meaningful.

---

### 4. Storefront Main View, Full Card Catalog & Shopping Cart

#### [NEW] `src/lib/cart/cart-store.ts`, `src/components/cart/FloatingCartButton.tsx`, & `src/components/cart/CartDrawer.tsx`
- Reactive client cart store backed by `localStorage` (`useSyncExternalStore`) capped at each listing's available `stock_quantity`.
- **Floating Cart Button (`FloatingCartButton`)**: Fixed bottom-right round floating button (`fixed right-6 bottom-6 z-40`, hidden on `/checkout` and `/dashboard` routes via `useLocation()`) featuring a live item-count badge that plays a spring pop animation whenever items are added or updated.
- Clicking the floating cart button opens a slide-over **Cart Drawer** showing added cards, condition/finish, `−`/`+` quantity steppers, subtotal in `₱`, and a **"Check out"** CTA navigating to `/checkout`.

#### [NEW] `src/pages/StorefrontPage.tsx` & `src/components/storefront/StorefrontView.tsx` (Main View — Cards Currently Selling)
- Hero header introducing your Riftbound card shop with live counts (cards in stock, sets available) and quick navigation to the Full Card Catalog.
- Fetches active `store_listings` directly from Supabase and displays all cards currently for sale:
  - Quick search bar, Rune Type filter chips, condition filter, and sort selector (`Newest`, `Price: Low to High`, `Price: High to Low`, `Energy`, `Might`).
  - Toggle to show/hide recently Sold Out cards (`stock_quantity === 0`).
  - **Storefront Card Tile**: High-res card artwork (`<img>` with `loading="lazy"`), Rune & Energy/Might pills, Condition + Finish badge (`NM · Foil`), stock indicator (`3 left`), PHP price (`₱250.00`), quick **View Card** modal/link, and **Add to Cart** button.

#### [NEW] `src/pages/CatalogPage.tsx`, `src/pages/CardDetailPage.tsx`, & `src/components/catalog/CatalogView.tsx` (All Riftbound Cards)
- **Search Input**: Instant search matching **card name** or **card description** (`printedRulesText` / `printedEffectText`), with clear button and result count.
- **Rune Type Filter Bar**: Interactive 6-rune segmented filter (`Fury`, `Calm`, `Mind`, `Body`, `Chaos`, `Order`) with official icons and multi-select toggle.
- **Sort Controls**: Sort dropdown/pills for **Energy** (`Low → High`, `High → Low`), **Might** (`Low → High`, `High → Low`), and **Name** (`A → Z`), plus an optional *"In Stock Only"* quick toggle.
- **Infinite-Scroll Card Grid**: Smoothly renders 24 cards per batch via `IntersectionObserver` across all 1,100+ cards. Cards that match an active `store_listings` entry display a prominent **"Selling · ₱..."** badge + quick Add-to-Cart action; clicking any card opens its full stats, rules text, and available variants (`/cards/:slug` or quick detail modal).

---

### 5. Shopify-Style Checkout & Xendit Payment Integration

#### [NEW] `src/pages/CheckoutPage.tsx` & `src/components/checkout/ShopifyCheckoutForm.tsx`
Designed to mirror **Shopify's default two-column checkout** UX (clean light neutral right summary panel `#fafafa`, crisp white left form column with floating-label style inputs, clear focus rings, and mobile collapsible order summary accordion):

- **Left Column (Checkout Form)**:
  1. **Express / Contact Section**: Email input + *"Email me with order updates and new card drops"* checkbox.
  2. **Delivery Section**:
     - Country/Region (`Philippines`), First name, Last name, Street Address, Barangay / Apartment / Suite, City, Postal code, Province dropdown, and Mobile Phone (`+63`).
  3. **Shipping Method Radio Group**:
     - *Standard Nationwide Courier (J&T / LBC)* — `₱120.00` (or free above configurable threshold)
     - *Metro Manila Same-Day Rider (Grab / Lalamove — buyer books on ready)* — `₱0.00`
     - *Local Meetup / Pickup* — `Free`
  4. **Payment Section**:
     - Shopify-style bordered payment container header with **"Xendit Secure Checkout"** and icons for **GCash**, **Maya**, **QRPH**, **Visa/Mastercard**, and **BPI/UnionBank**, plus the standard Shopify redirect helper graphic & note: *"After clicking 'Pay now', you will be redirected to Xendit Secure Checkout to complete your purchase securely."*
  5. **Billing Address Accordion**:
     - Radio toggle: *"Same as shipping address"* (default) vs *"Use a different billing address"* (expands billing fields).
  6. **Submit Button**: Full-width **"Pay now"** button showing loading spinner while invoking the `checkout` Edge Function and redirecting to Xendit.
- **Right Column (Sticky Order Summary)**:
  - Ordered card list with card thumbnail, Shopify-style top-right circular quantity badge, card name, `Condition · Finish` subtitle, and PHP line price (`₱`).
  - Order note input (optional).
  - Subtotal, Shipping cost, and `PHP ₱Total` readout.

#### [NEW] `supabase/functions/_shared/xendit.ts`
Typed Deno wrapper around Xendit REST Invoice API v2 (`https://api.xendit.co/v2/invoices`):
```ts
export async function createXenditInvoice(params: CreateInvoiceParams) {
  const secretKey = Deno.env.get("XENDIT_SECRET_KEY") ?? "";
  const appUrl = Deno.env.get("APP_URL") ?? "http://localhost:5173";
  const basicAuth = btoa(`${secretKey}:`);
  const res = await fetch("https://api.xendit.co/v2/invoices", {
    method: "POST",
    headers: {
      Authorization: `Basic ${basicAuth}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      external_id: params.orderNumber,
      amount: params.totalPhp,
      currency: "PHP",
      payer_email: params.customerEmail,
      description: `Riftbound Order ${params.orderNumber}`,
      customer: {
        given_names: params.firstName,
        surname: params.lastName,
        email: params.customerEmail,
        mobile_number: params.phone,
      },
      items: params.items.map((item) => ({
        name: `${item.cardName} (${item.condition} - ${item.finish})`,
        quantity: item.quantity,
        price: item.unitPricePhp,
        category: "Trading Cards",
      })),
      fees: params.shippingFeePhp > 0
        ? [{ type: "Shipping", value: params.shippingFeePhp }]
        : undefined,
      success_redirect_url: `${appUrl}/checkout/success?order=${params.orderNumber}`,
      failure_redirect_url: `${appUrl}/checkout/failed?order=${params.orderNumber}`,
    }),
  });
  // ...error handling & typed return { id, invoice_url, status, expiry_date }
}
```

#### [NEW] `supabase/functions/checkout/index.ts`, `supabase/functions/verify-checkout/index.ts`, `supabase/functions/xendit-webhook/index.ts`, `src/pages/CheckoutSuccessPage.tsx`, & `src/pages/CheckoutFailedPage.tsx`
- **`checkout` Edge Function**: Handles CORS, validates Zod schema, calls `create_order_and_reserve_stock` RPC using the service-role client, creates the Xendit Invoice, saves `xendit_invoice_id` & `xendit_invoice_url`, and returns `{ invoiceUrl, orderNumber }`. (If Xendit call fails, immediately runs `restore_order_stock` and marks the draft order failed so stock is never stranded.)
- **`xendit-webhook` Edge Function**: Validates `x-callback-token` via constant-time comparison, handles `PAID`/`SETTLED` (updates `payment_status = 'paid'`, `payment_channel`, `paid_at`) and `EXPIRED` (updates `payment_status = 'expired'`, `fulfillment_status = 'cancelled'`, and calls `restore_order_stock`).
- **`verify-checkout` Edge Function & `CheckoutSuccessPage.tsx`**: Clears the buyer's cart, verifies invoice status server-side against Xendit `GET /v2/invoices/{id}` as an immediate fallback for local dev, and displays a Shopify-style Order Confirmation receipt with all ordered cards.

---

### 6. Protected Seller Dashboard (Orders & Inventory)

#### [NEW] `src/pages/DashboardLoginPage.tsx`, `src/pages/AuthCallbackPage.tsx`, & `src/components/dashboard/DashboardLayout.tsx`
- Seller sign-in screen supporting **both**:
  1. **Email + Password** (`supabase.auth.signInWithPassword`)
  2. **Continue with Google** (`supabase.auth.signInWithOAuth({ provider: "google", options: { redirectTo: `${window.location.origin}/auth/callback` } })`)
- `<AuthCallbackPage>` completes PKCE code exchange (`supabase.auth.exchangeCodeForSession`) and redirects to `/dashboard`.
- `<ProtectedAdminRoute>` and `<DashboardLayout>` verify `user.email?.toLowerCase() === import.meta.env.VITE_SELLER_ADMIN_EMAIL?.toLowerCase()` (automatically signing out and showing an "Unauthorized account" message if a non-admin email signs in).
- Clean dashboard sidebar/topbar with navigation between **Orders** (`/dashboard`) and **Inventory** (`/dashboard/inventory`), plus a quick link back to the live Storefront.

#### [NEW] `src/pages/DashboardOrdersPage.tsx` & `src/pages/DashboardOrderDetailPage.tsx`
- **KPI Summary Cards**: Total Paid Revenue (`₱`), Unfulfilled Paid Orders count, Total Orders, Active Stock count & value.
- **Orders List View**:
  - Tabs for `All`, `Unfulfilled (Paid)`, `Awaiting Payment`, `Shipped`, `Completed`, `Cancelled`.
  - Search by Order `#`, customer name/email, or card name.
  - Each row shows Order `#`, timestamp, customer info, **inline visual preview of the cards in the order** (card thumbnails + `"3 cards (5 copies)"` expandable list), Xendit payment badge (`Paid via GCash` / `Awaiting Payment`), Fulfillment badge, and Total (`₱`).
- **Order Detail / Pull-Sheet View (`/dashboard/orders/:id`)**:
  - Dedicated **Cards in Order** table showing high-res card thumbnail, card name, `publicCode` (e.g., `OGN-001` for fast binder lookup), Condition, Finish, Quantity ordered, Unit Price (`₱`), and Line Total (`₱`).
  - Customer contact & copyable PH shipping address block, delivery method, Xendit Invoice ID & link, tracking number input, and fulfillment status buttons (`Mark Processing`, `Mark Shipped`, `Mark Completed`, `Cancel & Restore Stock`, calling `restore_order_stock` RPC on cancel).

#### [NEW] `src/pages/DashboardInventoryPage.tsx`
- **"Add Card to Store" Modal**: Search any card from the cached OpenRift catalog by name/code, select Condition (`NM`, `LP`, `MP`, `HP`), Finish (`Non-Foil`, `Foil`, `Overnumbered`, `Signed`), input PHP Price (`₱`) and Stock Quantity, and publish immediately to Supabase `store_listings` (reflected live on the Main Storefront).
- **Active Inventory Table**: Manage all your listed cards with inline price editing, `−`/`+` stock quantity buttons, active/hidden switch, and delete action.

---

## Verification Plan

### Automated Tests
1. **Unit Tests (`bun test`)**:
   - Catalog search, multi-rune filtering, and `energy`/`might` asc/desc sorting (including `null` stat handling) in `src/lib/catalog/__tests__/filter-and-sort.test.ts`.
   - Cart quantity clamping against `stock_quantity` and PHP subtotal calculations in `src/lib/cart/__tests__/cart-store.test.ts`.
   - Checkout payload Zod validation and Xendit webhook `x-callback-token` verification + `PAID`/`EXPIRED` state transitions in `supabase/functions/xendit-webhook/__tests__/webhook.test.ts`.
2. **Typecheck, Lint & Production Build**:
   ```bash
   bun run lint
   bunx tsc --noEmit
   bun run build
   ```

### Manual Verification
1. **Catalog Search, Sort & Filter**: Open `/catalog`, search by card name (e.g., `"Annie"`) and rules text (e.g., `"Bonus Damage"`), toggle individual and multiple Rune Types (`Fury`, `Mind`, `Order`), and verify sorting by `Energy` and `Might` ascending/descending.
2. **Inventory Management -> Main Storefront**: Sign in to `/dashboard`, add 2–3 Riftbound cards from the catalog with PHP prices and stock quantities, then visit `/` to confirm they appear immediately on the Main Storefront with accurate badges and stock counts.
3. **Shopify Checkout & Xendit Sandbox Payment**: Add cards to the cart, complete the guest Shopify-style form at `/checkout`, click **Pay now**, complete a simulated GCash/Maya payment on the Xendit sandbox invoice page, and confirm redirect to `/checkout/success` with stock decremented.
4. **Seller Orders Dashboard**: Open `/dashboard`, verify the new order appears as `Paid` with the exact ordered cards, quantities, customer shipping details, and test updating its fulfillment status to `Shipped`.
