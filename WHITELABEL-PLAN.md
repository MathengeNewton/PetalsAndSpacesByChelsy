# White Label Plan: Petals and Spaces by Chelsy

**Status: Implemented** (see implementation summary below)

## Overview

Transform the multi-tenant social commerce platform into a **single-brand white-labeled** app for **Petals and Spaces by Chelsy**. The company creates its own posts to **TikTok and Instagram only**. All other functionality (products, orders, shop, catalog, etc.) remains as-is. Shop front styling will be tackled separately.

---

## Phase 1: White Label (Branding)

### 1.1 App Branding — Replace Everywhere

| Location | Current | New |
|----------|---------|-----|
| **Admin app** | (legacy brand) | `Petals and Spaces by Chelsy` |
| **Shop app** | (legacy brand) | `Petals and Spaces by Chelsy` |
| **Package names** | `social-commerce-suite`, `@social-commerce/*` | Keep internal (optional rename later) |
| **Login placeholder** | (legacy admin email) | `admin@petalsandspaces.com` (or your domain) |
| **Seed admin email** | (legacy) | `admin@petalsandspaces.com` |
| **Footer / meta** | (legacy brand) | `Petals and Spaces by Chelsy` |

### 1.2 Files to Update (Branding)

- `apps/admin/app/layout.tsx` — metadata title/description
- `apps/admin/app/login/page.tsx` — logo text, footer, placeholder
- `apps/admin/app/components/AdminNav.tsx` — default title
- `apps/admin/app/dashboard/page.tsx` — AdminNav title
- `apps/admin/app/compose/page.tsx` — AdminNav title
- All other admin pages with `AdminNav title="Petals and Spaces · …"`
- `apps/shop/app/layout.tsx` — shop metadata
- `apps/shop/app/components/ShopHeader.tsx` — header brand
- `apps/shop/app/components/ShopFooter.tsx` — footer brand
- `apps/shop/app/about/page.tsx` — about copy
- `apps/shop/app/terms/page.tsx` — terms copy
- `apps/shop/app/privacy/page.tsx` — privacy copy
- `services/api/prisma/seed.ts` — tenant name, client name, admin email
- `services/api/.env` / `CLOUDINARY_UPLOAD_FOLDER` — optional: `petalsandspaces`
- `docker-compose.yml` — optional: container names (e.g. `petalsandspaces-*`)

---

## Phase 2: Single Company (Remove Multi-Tenant Post Creation)

### 2.1 Conceptual Change

- **Before:** Tenant → many Clients → user picks client when creating a post
- **After:** Single Tenant + single Client → no client picker; all posts belong to the one company

We keep `tenantId` and `clientId` in the schema for compatibility but **always use the single seeded client**.

### 2.2 Backend Changes

#### Seed (Single Company)

- Tenant name: `Petals and Spaces by Chelsy`
- Single client: `Petals and Spaces by Chelsy` (or "Main")
- Admin user: `admin@petalsandspaces.com` (or your email)
- Remove extra demo clients; ensure exactly one client exists after seed

#### API: Resolve Client Automatically

- **Posts controller / service:** If no `clientId` in body, derive it from the user’s tenant (e.g. first/only client).
- **Compose flow:** API can accept `clientId` optional; if omitted, use the single client for that tenant.
- **No changes to DB schema** — keep `clientId` on posts, integrations, etc.

### 2.3 Frontend Changes (Compose)

- **Remove Step 0 (Client Selection)** from the compose wizard
- **Default `selectedClientId`** to the single client (fetch once on load, or from `/me` if we add `defaultClientId`)
- **Simplify STEPS:** `['Media', 'Destinations', 'Content', 'Products']` (4 steps instead of 5)
- **Remove** “Who is this post for?” UI and client picker
- **Optional:** Add `defaultClientId` to `/auth/me` for single-tenant setups

### 2.4 Other Admin Pages

- **Integrations page:** Single client → can hide client dropdown or pre-select the only client
- **Posts / Calendar:** Remove client filter or hide it when there’s only one client
- **Posts Analysis:** Same — single client, simplify or hide client filter
- **Clients page:** Either hide from nav (admin) or keep for edge cases (e.g. future “brands” under same company)
- **Dashboard:** Remove “Clients” stat or keep as “1” for consistency

---

## Phase 3: Platforms — TikTok & Instagram Only

### 3.1 Remove Facebook & Twitter

| Layer | What to Remove |
|-------|----------------|
| **Publishing worker** | `case 'facebook'`, `case 'twitter'` in `publishing.processor.ts` |
| **Publishing service** | `facebook_page`, `twitter_account` from `destTypeToPlatform` |
| **Integrations service** | Facebook/Twitter OAuth and token exchange logic |
| **Shared types** | `FACEBOOK`, `TWITTER` from enums (or mark deprecated) |
| **Shared constants** | `FACEBOOK`, `TWITTER`, `FACEBOOK_PAGE`, `TWITTER_ACCOUNT`, caption/rate limits |
| **Shared schemas** | Remove `facebook`, `twitter` from caption/platform enums |
| **Admin compose** | Remove facebook/twitter from `captions`, `destTypeToPlatform`, `PLATFORM_LABELS`, `CAPTION_LIMITS` |
| **Admin integrations** | Remove Facebook & Twitter provider cards and connect flows |
| **Admin clients/[id]** | Remove Facebook & Twitter connect buttons |
| **Admin posts/analysis** | Remove `facebook_page`, `twitter_account` from destination type labels |
| **OAuth pages** | Keep `/settings/oauth/facebook` only if we still need Instagram (Instagram uses Meta OAuth) — see below |
| **Link generation** | Remove `facebook`, `twitter` branches if unused |

### 3.2 Instagram via Meta

- Instagram uses **Meta (Facebook) OAuth** — same app, different scopes.
- We keep `/settings/oauth/facebook` for **Instagram only** (no Facebook Pages).
- Integrations service: keep Meta OAuth flow but only create `instagram_business` destinations; skip `facebook_page`.
- Remove Facebook Page creation and Facebook posting logic.

### 3.3 Summary of Platforms

| Platform | OAuth | Posting | Keep? |
|----------|-------|---------|-------|
| Instagram | Meta OAuth | Yes | ✅ |
| TikTok | TikTok OAuth | Yes | ✅ |
| Facebook | Meta OAuth | No | ❌ Remove |
| Twitter | — | No | ❌ Remove |

---

## Phase 4: File-Level Checklist

### Admin App (`apps/admin/`)

- [ ] `app/layout.tsx` — title/description → Petals and Spaces
- [ ] `app/login/page.tsx` — brand, footer, placeholder
- [ ] `app/components/AdminNav.tsx` — default title
- [ ] `app/dashboard/page.tsx` — AdminNav, optional: hide Clients stat
- [ ] `app/compose/page.tsx` — Remove client step, default client, remove facebook/twitter
- [ ] `app/integrations/page.tsx` — Remove Facebook/Twitter providers, simplify client UI
- [ ] `app/clients/page.tsx` — Consider hiding from nav for single-company
- [ ] `app/clients/[id]/page.tsx` — Remove Facebook/Twitter connect
- [ ] `app/posts/page.tsx` — Remove/simplify client filter
- [ ] `app/posts/calendar/page.tsx` — Same
- [ ] `app/posts/analysis/page.tsx` — Remove facebook/twitter from labels
- [ ] `app/posts/[id]/page.tsx` — AdminNav
- [ ] `app/settings/page.tsx` — AdminNav
- [ ] `app/settings/oauth/facebook/page.tsx` — Instagram only (optional rename)
- [ ] `app/settings/oauth/tiktok/page.tsx` — Brand
- [ ] `app/catalog/page.tsx` — AdminNav
- [ ] `app/orders/page.tsx` — AdminNav
- [ ] `app/suppliers/page.tsx` — AdminNav
- [ ] `app/staff/page.tsx` — AdminNav
- [ ] `app/billing/page.tsx`, `billing/[id]/page.tsx` — AdminNav
- [ ] `app/messages/page.tsx` — AdminNav

### Shop App (`apps/shop/`)

- [ ] `app/layout.tsx` — metadata
- [ ] `app/components/ShopHeader.tsx` — brand
- [ ] `app/components/ShopFooter.tsx` — brand
- [ ] `app/about/page.tsx` — copy
- [ ] `app/terms/page.tsx` — copy
- [ ] `app/privacy/page.tsx` — copy

### API (`services/api/`)

- [ ] `prisma/seed.ts` — Petals and Spaces tenant/client, admin email
- [ ] `src/posts/posts.controller.ts` — optional: derive clientId if not provided
- [ ] `src/posts/posts.service.ts` — same
- [ ] `src/publishing/publishing.service.ts` — remove facebook/twitter from destTypeToPlatform
- [ ] `src/integrations/integrations.service.ts` — remove Facebook Page creation; Instagram only
- [ ] `src/link-generation/link-generation.service.ts` — remove facebook/twitter if present

### Worker (`services/worker/`)

- [ ] `src/processors/publishing.processor.ts` — remove `case 'facebook'`, `case 'twitter'`

### Shared (`packages/shared/`)

- [ ] `src/types.ts` — remove FACEBOOK, TWITTER (or narrow to instagram, tiktok)
- [ ] `src/constants.ts` — remove facebook, twitter from providers, destinations, caption limits, rate limits
- [ ] `src/schemas.ts` — captions/platform enums: `['instagram', 'tiktok']` only

### Docs / Config

- [ ] `DEPLOY.md` — update domain examples if needed
- [ ] `TIKTOK-SETUP.md` — update domain examples
- [ ] `.env.example` — optional updates

---

## Phase 5: Migration Strategy

1. **No DB migration needed** for white label or platform removal — schema stays the same.
2. **Re-seed after changes:** Run `pnpm seed` to get Petals and Spaces tenant/client and admin user.
3. **Existing data:** If you have data, create a migration or script to rename tenant/client and optionally clean up Facebook/Twitter integrations/destinations.

---

## Phase 6: What Stays the Same

- **Products, catalog, orders** — unchanged
- **Shop storefront** — branding only (layout/styling in a later phase)
- **Media upload, OAuth (Instagram/TikTok), link generation** — logic unchanged
- **Scheduling, publish now, post status** — unchanged
- **Staff, settings, billing, messages** — unchanged
- **Auth (login, JWT, refresh)** — unchanged
- **Tenant guards, middleware** — kept (single tenant but structure remains)

---

## Recommended Order of Work

1. **White label first** — branding across admin + shop
2. **Single company** — remove client step from compose, default to single client
3. **Platforms** — remove Facebook & Twitter from UI, API, worker
4. **Polish** — hide/simplify Clients where appropriate, update seed
5. **Shop front** — separate task (design, layout, product display)

---

## Quick Reference: New Brand

- **Name:** Petals and Spaces by Chelsy
- **Short:** Petals and Spaces
- **Admin default title:** Petals and Spaces
- **Shop title:** Petals and Spaces by Chelsy
