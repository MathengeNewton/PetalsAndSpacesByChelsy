'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';

export type ProductVariant = {
  id: string;
  name: string;
  price?: number | string | null;
  sku?: string;
  stock?: number;
};

export type HamperProduct = {
  id: string;
  slug: string;
  title: string;
  listPrice?: unknown;
  price?: unknown;
  currency?: string;
  images?: Array<{ media?: { url: string } }>;
  variants?: ProductVariant[];
};

function num(v: unknown): number {
  if (typeof v === 'number') return v;
  if (v != null && typeof (v as { toString?: () => string }).toString === 'function') {
    return Number((v as { toString(): string }).toString());
  }
  return Number(v);
}

type HamperOptionsModalProps = {
  product: HamperProduct;
  open: boolean;
  onClose: () => void;
};

export default function HamperOptionsModal({ product, open, onClose }: HamperOptionsModalProps) {
  const router = useRouter();
  const { addToCart } = useCart();
  const { toast } = useToast();
  const [quantity, setQuantity] = useState(1);
  const [selectedVariant, setSelectedVariant] = useState<ProductVariant | null>(null);
  const [adding, setAdding] = useState(false);

  const variants = product.variants ?? [];
  const currency = product.currency ?? 'KES';

  useEffect(() => {
    if (open) {
      setQuantity(1);
      setSelectedVariant(variants.length > 0 ? variants[0] : null);
    }
  }, [open, product.id, variants.length]);

  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    if (open) {
      window.addEventListener('keydown', handleEscape);
      document.body.style.overflow = 'hidden';
    }
    return () => {
      window.removeEventListener('keydown', handleEscape);
      document.body.style.overflow = '';
    };
  }, [open, onClose]);

  const unitPrice =
    selectedVariant?.price != null
      ? num(selectedVariant.price)
      : product.listPrice != null
        ? num(product.listPrice)
        : product.price != null
          ? num(product.price)
          : 0;
  const totalPrice = unitPrice * quantity;
  const maxStock = selectedVariant?.stock ?? 999;

  const handleAddToCart = async () => {
    if (variants.length > 0 && !selectedVariant) {
      toast('Please select an option', 'error');
      return;
    }
    setAdding(true);
    try {
      await addToCart(product.id, quantity, selectedVariant?.id);
      toast('Added to cart', 'success');
      onClose();
    } catch (err) {
      toast((err as Error).message || 'Failed to add to cart', 'error');
    } finally {
      setAdding(false);
    }
  };

  const handleBuyNow = async () => {
    if (variants.length > 0 && !selectedVariant) {
      toast('Please select an option', 'error');
      return;
    }
    setAdding(true);
    try {
      await addToCart(product.id, quantity, selectedVariant?.id);
      onClose();
      router.push('/checkout');
    } catch (err) {
      toast((err as Error).message || 'Failed to add to cart', 'error');
    } finally {
      setAdding(false);
    }
  };

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="hamper-modal-title"
    >
      <div
        className="absolute inset-0 bg-black/60"
        onClick={onClose}
        aria-hidden="true"
      />
      <div
        className="relative w-full max-w-lg max-h-[90dvh] overflow-y-auto bg-shop-card rounded-2xl border border-shop-border shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-0">
          <div className="w-full aspect-[3/4] sm:aspect-square bg-shop-bg flex-shrink-0">
            {product.images?.[0]?.media ? (
              <img
                src={product.images[0].media.url}
                alt={product.title}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center bg-shop-placeholder">
                <span className="text-3xl text-shop-placeholder-fg font-medium uppercase">
                  {product.title?.slice(0, 1) || '?'}
                </span>
              </div>
            )}
          </div>
          <div className="flex flex-col p-6">
            <h2 id="hamper-modal-title" className="text-xl font-bold text-shop-fg mb-4">
              {product.title}
            </h2>

            {variants.length > 0 && (
              <div className="mb-4">
                <label className="block text-sm font-semibold text-shop-fg mb-2">
                  Choose option
                </label>
                <div className="flex flex-wrap gap-2">
                  {variants.map((v) => (
                    <button
                      key={v.id}
                      type="button"
                      onClick={() => setSelectedVariant(v)}
                      disabled={v.stock === 0}
                      className={`px-4 py-2 rounded-xl text-sm font-medium transition-all border-2 ${
                        selectedVariant?.id === v.id
                          ? 'border-shop-accent bg-shop-accent/20 text-shop-accent'
                          : 'border-shop-border hover:border-shop-muted text-shop-fg'
                      } ${v.stock === 0 ? 'opacity-50 cursor-not-allowed' : ''}`}
                    >
                      {v.name}
                      {v.price != null && (
                        <span className="block text-xs font-normal mt-0.5 text-shop-muted">
                          {currency} {num(v.price).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                        </span>
                      )}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="mb-4">
              <label className="block text-sm font-semibold text-shop-fg mb-2">Quantity</label>
              <div className="inline-flex items-center border-2 border-shop-border rounded-xl overflow-hidden">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="w-11 h-11 flex items-center justify-center font-bold text-shop-fg hover:bg-shop-border/50 transition-colors"
                  aria-label="Decrease quantity"
                >
                  −
                </button>
                <span className="w-12 text-center text-lg font-bold py-2 bg-shop-bg text-shop-fg border-x border-shop-border">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.min(maxStock, q + 1))}
                  className="w-11 h-11 flex items-center justify-center font-bold text-shop-fg hover:bg-shop-border/50 transition-colors"
                  aria-label="Increase quantity"
                >
                  +
                </button>
              </div>
            </div>

            <p className="text-lg font-bold text-shop-fg mb-1">
              {currency} {totalPrice.toLocaleString(undefined, { minimumFractionDigits: 2 })}
            </p>
            <p className="text-xs text-shop-muted mb-6">Tax included.</p>

            <div className="flex flex-col gap-3 mt-auto">
              <button
                type="button"
                onClick={handleAddToCart}
                disabled={adding || (variants.length > 0 && !selectedVariant)}
                className="w-full py-3.5 rounded-xl font-bold bg-gradient-floral text-white hover:opacity-95 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed shadow-sm"
              >
                {adding ? 'Adding…' : 'Add to Cart'}
              </button>
              <button
                type="button"
                onClick={handleBuyNow}
                disabled={adding || (variants.length > 0 && !selectedVariant)}
                className="w-full py-3.5 rounded-xl font-bold bg-gradient-rose text-white hover:opacity-95 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed shadow-sm"
              >
                Buy It Now
              </button>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="mt-4 text-sm text-shop-muted hover:text-shop-fg uppercase tracking-wider"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
