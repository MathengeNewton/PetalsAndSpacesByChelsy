# How to Add Products and Populate the Shop

Use the **Admin** app to add products and assign them to categories (Flowers, Gift Hampers, For Her, For Him, Cards, etc.). The shop will then show those products under the right nav and category pages.

---

## 1. Make sure categories and supplier exist

Categories and at least one supplier are created by the **database seed**:

```bash
cd services/api
npx prisma migrate deploy   # if you haven’t run migrations yet
npx prisma db seed
```

This creates:

- **Categories**: Flowers, Gift Hampers, Gift Cards, Cards, Scented Candles, Chocolates, Corporate Gifts, **For Her**, **For Him**, Apparel  
- **Supplier**: “Demo Supplier” (you need at least one supplier to create products)

You can add more categories or suppliers later from the admin **Catalog** tab.

---

## 2. Open the Admin and go to Catalog

1. Log in to the **Admin** app (e.g. `http://localhost:3001` or your admin URL).
2. Open **Catalog** in the sidebar (or go to `/catalog`).
3. Switch to the **Products** tab (not Categories).

---

## 3. Add a product

1. Click **Add Product** (or “Add product”).
2. Fill the form:

   | Field | Required | Notes |
   |-------|----------|--------|
   | **Supplier** | Yes | Pick a supplier (e.g. “Demo Supplier”). Create one under Catalog if needed. |
   | **Category** | No | Pick where the product should appear: **Flowers**, **Gift Hampers**, **For Her**, **For Him**, Cards, Gift Cards, Scented Candles, Chocolates, Corporate Gifts, or Apparel. |
   | **Product photos** | No | Upload at least one image; first image is the main one. |
   | **Title** | Yes | Product name (e.g. “Red Roses Bouquet”). |
   | **Description** | Yes | Short description; used for search and filters. |
   | **Slug** | Yes | URL-friendly id (e.g. `red-roses-bouquet`). Must be unique. |
   | **List price** | Yes | Price shown on the shop (e.g. 4500). |
   | **Status** | Yes | Use **Published** so the product appears on the shop. Draft stays hidden. |
   | **Currency** | Yes | e.g. KES. |
   | **Variants** (optional) | No | For multiple options (e.g. size/color), add variant name and options. |

3. Click **Save**.

The product is now in the database. If you chose a category and set status to **Published**, it will show:

- On **All Products** (`/products`).
- On that category’s page (e.g. `/products/flowers`, `/products/for-her`, `/products/for-him`).
- In the nav mega-menu “Our Favs” if you set that category’s featured products (see below).

---

## 4. Assign products to Flowers, Gift Hampers, Her, Him, etc.

- **Flowers** → Category: **Flowers**  
- **Gift Hampers** → Category: **Gift Hampers**  
- **Her** (nav) → Category: **For Her**  
- **Him** (nav) → Category: **For Him**  
- **Cards** → Category: **Cards**  
- Same idea for Gift Cards, Scented Candles, Chocolates, Corporate Gifts.

So: when adding or editing a product, pick the right **Category** in the dropdown. That’s how you “add products under” Flowers, Gift Hampers, Her, Him, and the rest.

---

## 5. Featured products in the nav (“Our Favs”)

To show 2–3 products in the header dropdown for a category (e.g. under “Flowers”):

1. In **Catalog**, open the **Categories** tab.
2. Click **Edit** on the category (e.g. Flowers).
3. In **Featured products (nav “Our Favs”, max 5)**, check the products you want.
4. Save.

Those products will appear in the mega-menu for that category. (You need to have created and published the products first.)

---

## 6. Bulk import (CSV)

To add many products at once:

1. **Catalog** → **Products** tab.
2. Use the **Bulk upload** option (CSV).
3. CSV should include at least: `title`, `description`, `slug`, `listprice`, `status`, `supplier_id`, and optionally `category_id`.  
   Use the same category IDs you see in the admin (or create categories first and copy their IDs).

After import, set **Status** to **Published** (via edit or bulk update) so products show on the shop.

---

## Summary

| Goal | Where | What to do |
|------|--------|------------|
| Add products under Flowers, Hampers, Her, Him, etc. | Admin → Catalog → Products → Add/Edit product | Choose **Category** (Flowers, Gift Hampers, For Her, For Him, …) and save. |
| Categories missing in dropdown | Run seed or add in Catalog → Categories | `npx prisma db seed` or create categories in admin. |
| No supplier in dropdown | Catalog or seed | Create a supplier in admin or run seed for “Demo Supplier”. |
| Products not visible on site | Product form | Set **Status** to **Published**. |
| Show products in nav “Our Favs” | Catalog → Categories → Edit category | Select up to 5 **Featured products** and save. |

All of this uses the existing backend: no extra APIs needed. Products are stored with a `categoryId`; the shop and nav read categories and products from the store API.
