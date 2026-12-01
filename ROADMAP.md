# Riftbound Arcane Exchange — 100x Vision & Roadmap

Transform **Riftbound Arcane Exchange** from a single-seller storefront into a **closed-loop TCG ecosystem** (combining **TCGplayer + Moxfield + ManaBox**) purpose-built for **Riftbound: League of Legends TCG**, starting in PH/SEA and scaling globally.

---

## The 5 Pillars of the 100x Vision

### 1. Close the "Build → Own → Buy" Loop (Deckbuilder × Commerce)
Connect `/deckbuilder` directly to live store inventory and player collections to turn deckbuilding into an automated conversion engine:
- **1-Click "Buy Missing Cards"**: Compare any decklist against the user's Collection Binder and live store inventory, then add all missing singles to the cart in one click with a total `₱` breakdown.
- **Cloud Decks & Public Sharing**: Move saved decks from `localStorage` to Supabase (`public.decks`) with shareable URLs (`/decks/:id`), copyable deck codes, deck primers, and auto-generated social share cards.
- **Playtester & Curve Analytics**: Add an Energy/Might/Domain curve visualizer and a browser **Opening Hand & Mulligan Simulator** (goldfish mode) directly inside `/deckbuilder`.

### 2. Next-Gen Vision Scanner & Portfolio Vault (The "ManaBox" Engine)
Upgrade beyond text OCR (`tesseract.js`) to handle foils, sleeves, and glare:
- **Visual Art-Matching Scanner (WebGPU / ONNX)**: Precompute lightweight image embeddings / perceptual hashes for all 1,106+ OpenRift card arts so the camera identifies cards in **<150ms** even in sleeves, at angles, or under LGS lighting — including multi-card scanning (point at a binder page, scan 9 cards at once).
- **Personal Binder & Portfolio Tracker**: Users scan their physical cards into a synced **My Collection** vault tracking total collection value (`₱`), set completion percentages, and 7d/30d price movers.
- **Instant Buylist / Trade-In**: Players scan a stack of unwanted pulls → get an automated `₱` buylist quote → convert to store credit or GCash payout once mailed in.

### 3. Multi-Vendor Marketplace & LGS Network (The "TCGplayer of PH/SEA")
Expand beyond a single `seller_admins` shop into a multi-seller marketplace:
- **Verified Sellers & Local Game Stores (LGS)**: Onboard PH hobby shops and trusted collectors with their own inventory dashboards, seller ratings, and verification badges.
- **Smart Cart Optimizer**: When a player clicks "Buy Deck", automatically optimize across multiple sellers to find the lowest **cards + shipping** combination (prioritizing single-seller bundles or Metro Manila meetup hubs).
- **Escrow & Split Payouts**: Use Xendit split payouts/disbursements to hold buyer funds and release payouts automatically once courier tracking confirms delivery.

### 4. Competitive Meta & Tournament Hub (Demand Generation)
Drive organic traffic and card demand from competitive play:
- **LGS Tournament Submissions**: Let local stores host weekly events where players submit their `/deckbuilder` links in one click.
- **Live Meta Tier List**: Aggregate winning tournament decks into **"Top Legends"**, **"Most Played Staples"**, and **"Trending Price Spikes"** — every card on the meta page links directly to live listings for sale.

### 5. Live Commerce & Automated Fulfillment
- **Realtime Auctions & Box Breaks**: Use **Supabase Realtime** for timed high-end singles auctions (Overnumbered / Signed hits) with anti-sniping timers and live sealed-box break slot claiming.
- **Zero-Touch Shipping Ops**: Integrate courier APIs (LBC / J&T / Lalamove) to auto-generate waybills, printable pull-sheets, and automated delivery notifications via Resend + Viber/Messenger.
- **Customer Portal (`/account`)**: Let signed-in users view order history, upload bank transfer proofs, track LBC shipments, and manage saved decks/binders in one place.

---

## Phased Implementation Roadmap

| Phase | Horizon | Focus | Why It Matters |
| :--- | :--- | :--- | :--- |
| **Phase 1: Close the Loop** | Weeks 1–2 | Cloud decks in Supabase, **"Buy Missing Cards"** from Deckbuilder → Cart, Energy/Might curve + opening-hand tester, `/account` order history | Immediately turns deckbuilders into buyers with zero new infrastructure |
| **Phase 2: Binder & Vision** | Weeks 3–6 | Art-fingerprint camera scanner, **My Collection** binder, PHP market price tracking, **Instant Buylist** intake | Drives daily retention and creates a supply pipeline for your store |
| **Phase 3: Marketplace** | Months 2–3 | Multi-vendor seller onboarding, **Cart Optimizer**, seller ratings, escrow/split payouts, courier waybill automation | Scales inventory 50x beyond what one seller can hold |
| **Phase 4: Meta & Live** | Months 4–6 | Tournament decklist intake, **Live Meta Dashboard**, Supabase Realtime auctions & box breaks | Builds a defensible community moat around Riftbound |
