# Plan: Digital Gift Cards & Configurable Gift Templates

Granular, tickable implementation and test plan.

---

## Phase 1: Digital Gift Cards ✅ (Done)

- [x] **gc-1** Schema: Add `GiftCard` model + migration (`prisma/migrations/20260305120000_add_gift_cards`)
- [x] **gc-2** Gift card service: `validate`, `applyToOrder`, `deduct`, `issue` (unique code generation)
- [x] **gc-3** Store API: `POST /store/gift-cards/validate`; order create accepts `giftCardCode`
- [x] **gc-4** Issuance: On order create, for each line item in category `gift-cards`, issue one gift card per quantity with balance = unit price
- [x] **gc-5** Shop: Checkout gift card input, Apply/Remove, show discount; send `giftCardCode` in order; show issued codes on order confirmation (sessionStorage)

### Manual test (Phase 1)

1. **Apply migration** (when DB is up):  
   `cd services/api && npx prisma migrate deploy`

2. **Create a gift card product** (Admin):  
   - Category: Gift Cards (slug `gift-cards`)  
   - Publish a product e.g. "Digital Gift Card KES 1,000" with listPrice 1000

3. **Validate API**  
   - `POST /store/gift-cards/validate` body `{ "tenantId": "<tenant-id>", "code": "ANY" }` → `{ "valid": false, "balance": 0, "currency": "KES" }`

4. **Purchase gift card**  
   - Shop: Add "Digital Gift Card KES 1,000" to cart → Checkout → Place order  
   - Order confirmation should show one issued code (e.g. 12-char hex)

5. **Redeem gift card**  
   - Add any product to cart → Checkout → Enter the issued code → Apply  
   - Total should decrease by min(code balance, cart total)  
   - Place order → balance should be deducted

---

## Phase 2: Configurable Gift (Templates) — Pending

- [ ] **tpl-1** Schema: `GiftOptionTemplate` (optionGroupsJson); Product.optionTemplateId; CartItem.optionsJson + optional price; OrderItem.optionsJson
- [ ] **tpl-2** Store API: addToCart / createOrder accept `optionsJson`; validate options against template; compute line price (base + options)
- [ ] **tpl-3** Admin: CRUD option templates; product form template picker
- [ ] **tpl-4** Shop: Configurable product page (option groups); cart/checkout show selected options

---

## Phase 3: Seed & Cleanup — Pending

- [ ] **seed-1** Seed: Trim or remove demo products; keep categories; no gift card or template data from seed

---

## Phase 4: Testing

- [x] **test-1** Unit: Gift card validate/apply/deduct (gift-cards.service.spec.ts); order create with/without gift card (orders.service.spec.ts)
- [ ] **test-2** Manual or e2e: Configurable product add-to-cart and order with options (after tpl-4)

---

## Files touched (Phase 1)

- `services/api/prisma/schema.prisma` — GiftCard model, Tenant.giftCards
- `services/api/prisma/migrations/20260305120000_add_gift_cards/migration.sql`
- `services/api/src/gift-cards/gift-cards.service.ts` (new)
- `services/api/src/gift-cards/gift-cards.module.ts` (new)
- `services/api/src/gift-cards/gift-cards.service.spec.ts` (new)
- `services/api/src/orders/orders.service.ts` — gift card apply, deduct, issuance
- `services/api/src/orders/orders.module.ts` — GiftCardsModule
- `services/api/src/store/store.controller.ts` — validate endpoint; createOrder response issuedGiftCardCodes
- `services/api/src/store/store.module.ts` — GiftCardsModule
- `packages/shared/src/schemas.ts` — createOrderSchema.giftCardCode
- `apps/shop/app/checkout/page.tsx` — gift card input, Apply, discount, send code, sessionStorage
- `apps/shop/app/order/[publicId]/page.tsx` — show issued codes from sessionStorage
