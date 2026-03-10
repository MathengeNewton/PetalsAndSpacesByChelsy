-- DropIndex
DROP INDEX "carts_cart_token_idx";

-- AlterTable
ALTER TABLE "product_categories" ADD COLUMN     "image_url" TEXT;

-- CreateIndex
CREATE INDEX "carts_tenant_id_cart_token_idx" ON "carts"("tenant_id", "cart_token");
