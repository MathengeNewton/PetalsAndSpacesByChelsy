'use client';

import { useRef, useState } from 'react';
import Link from 'next/link';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import HamperOptionsModal from './HamperOptionsModal';

type Product = {
  id: string;
  slug: string;
  title: string;
  listPrice?: unknown;
  price?: unknown;
  currency?: string;
  images?: Array<{ media?: { url: string } }>;
  category?: { id: string; name: string; slug: string } | null;
  variants?: Array<{ id: string; name: string; price?: number | string | null }>;
};

function num(v: unknown): number {
  if (typeof v === 'number') return v;
  if (v != null && typeof (v as { toString?: () => string }).toString === 'function') {
    return Number((v as { toString(): string }).toString());
  }
  return Number(v);
}

const VARIANT_COLORS: Record<string, string> = {
  red: '#dc2626',
  pink: '#ec4899',
  white: '#f5f5f5',
  yellow: '#eab308',
  orange: '#ea580c',
  purple: '#8b5cf6',
  blue: '#3b82f6',
  default: '#9ca3af',
};

function getColorForVariant(name: string): string {
  const key = Object.keys(VARIANT_COLORS).find((k) =>
    name.toLowerCase().includes(k)
  );
  return key ? VARIANT_COLORS[key] : VARIANT_COLORS.default;
}

function ProductImage({
  src,
  alt,
  title,
}: {
  src: string;
  alt: string;
  title: string;
}) {
  const [errored, setErrored] = useState(false);
  if (errored) return <ProductPlaceholder title={title} />;
  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      onError={() => setErrored(true)}
      className="w-full h-full object-cover object-center group-hover/card:scale-105 transition-transform duration-300"
    />
  );
}

function ProductPlaceholder({ title }: { title: string }) {
  return (
    <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-shop-placeholder to-pink-100">
      <svg
        className="w-12 h-12 text-shop-placeholder-fg/60 mb-2"
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={1.5}
          d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14"
        />
      </svg>
      <span className="text-xs text-shop-placeholder-fg/70 font-medium uppercase tracking-wide">
        {title?.slice(0, 12) || 'Product'}
      </span>
    </div>
  );
}

type TabConfig = { label: string; products: Product[] };

type GiftsCarouselSectionProps = {
  tabs: TabConfig[];
  defaultTabIndex?: number;
};

export default function GiftsCarouselSection({
  tabs,
  defaultTabIndex = 0,
}: GiftsCarouselSectionProps) {
  const [activeTab, setActiveTab] = useState(defaultTabIndex);
  const scrollRef = useRef<HTMLDivElement>(null);
  const { addToCart } = useCart();
  const { toast } = useToast();
  const [hamperProduct, setHamperProduct] = useState<Product | null>(null);

  const currentProducts = tabs[activeTab]?.products ?? [];

  const scroll = (direction: 'left' | 'right') => {
    const el = scrollRef.current;
    if (!el) return;
    const step = 280;
    el.scrollBy({ left: direction === 'left' ? -step : step, behavior: 'smooth' });
  };

  const handleAddToCart = async (product: Product) => {
    const variants = product.variants ?? [];
    if (variants.length > 1) {
      setHamperProduct(product);
      return;
    }
    try {
      await addToCart(product.id, 1);
      toast('Added to cart', 'success');
    } catch (err) {
      toast((err as Error).message || 'Failed to add to cart', 'error');
    }
  };

  return (
    <section className="mb-12" aria-label="Gifts She'll Love">
      {/* Header: title, More Options, tabs */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-5 px-1">
        <div className="flex items-center gap-4">
          <h2 className="text-2xl font-bold text-shop-fg">Gifts She&apos;ll Love</h2>
          <Link
            href="/products"
            className="text-sm font-medium text-shop-accent hover:text-shop-accent-hover whitespace-nowrap"
          >
            More Options &gt;
          </Link>
        </div>
        {tabs.length > 1 && (
          <div className="flex gap-1 border-b border-shop-border">
            {tabs.map((tab, i) => (
              <button
                key={tab.label}
                type="button"
                onClick={() => setActiveTab(i)}
                className={`px-4 py-2 text-sm font-medium transition-colors -mb-px ${
                  activeTab === i
                    ? 'text-shop-accent border-b-2 border-shop-accent'
                    : 'text-shop-muted hover:text-shop-fg'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Carousel with arrows */}
      <div className="relative group">
        <button
          type="button"
          onClick={() => scroll('left')}
          className="absolute left-0 top-1/2 -translate-y-1/2 z-10 w-10 h-10 rounded-full bg-white/95 shadow-md border border-shop-border flex items-center justify-center text-shop-fg hover:bg-white hover:border-shop-accent transition-all opacity-80 hover:opacity-100"
          aria-label="Scroll left"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        </button>
        <button
          type="button"
          onClick={() => scroll('right')}
          className="absolute right-0 top-1/2 -translate-y-1/2 z-10 w-10 h-10 rounded-full bg-white/95 shadow-md border border-shop-border flex items-center justify-center text-shop-fg hover:bg-white hover:border-shop-accent transition-all opacity-80 hover:opacity-100"
          aria-label="Scroll right"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
        </button>

        <div
          ref={scrollRef}
          className="horizontal-scroll overflow-x-auto scroll-smooth pb-4 px-1"
          style={{ scrollbarWidth: 'thin' }}
        >
          <div className="flex gap-5 pl-2 pr-2">
            {currentProducts.map((product) => {
              const variants = product.variants ?? [];
              const hasMultipleVariants = variants.length > 1;
              const displayPrice = hasMultipleVariants && variants[0]?.price != null
                ? num(variants[0].price)
                : product.listPrice != null
                  ? num(product.listPrice)
                  : product.price != null
                    ? num(product.price)
                    : 0;
              const currency = product.currency ?? 'KES';

              return (
                <div
                  key={product.id}
                  className="shrink-0 w-[200px] sm:w-[220px] flex flex-col group/card"
                >
                  <Link
                    href={`/p/${product.slug}`}
                    className="flex flex-col bg-shop-card rounded-xl border border-shop-border overflow-hidden hover:border-shop-accent/50 hover:shadow-lg transition-all h-full"
                  >
                    <div className="w-full aspect-[3/4] bg-shop-bg relative overflow-hidden flex-shrink-0">
                      {product.images?.[0]?.media ? (
                        <ProductImage
                          src={product.images[0].media.url}
                          alt={product.title}
                          title={product.title}
                        />
                      ) : (
                        <ProductPlaceholder title={product.title} />
                      )}
                    </div>
                    <div className="p-3 flex flex-col flex-1">
                      <h3 className="font-medium text-shop-fg text-sm line-clamp-2 leading-tight min-h-[2.5rem]">
                        {product.title}
                      </h3>
                      {variants.length > 0 && (
                        <div className="flex items-center gap-1 mt-2 flex-wrap">
                          {variants.slice(0, 5).map((v, i) => (
                            <span
                              key={v.id}
                              className="w-3 h-3 rounded-full border border-shop-border"
                              style={{
                                backgroundColor: getColorForVariant(v.name),
                              }}
                              title={v.name}
                            />
                          ))}
                          {variants.length > 5 && (
                            <span className="text-xs text-shop-muted">+{variants.length - 5}</span>
                          )}
                        </div>
                      )}
                      <p className="text-sm font-semibold text-shop-fg mt-2">
                        {hasMultipleVariants ? 'From ' : ''}
                        KSh{displayPrice.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                      </p>
                    </div>
                  </Link>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.preventDefault();
                      handleAddToCart(product);
                    }}
                    className="mt-2 w-full py-2.5 rounded-lg border border-shop-border bg-shop-bg text-sm font-medium text-shop-fg hover:bg-shop-accent hover:text-white hover:border-shop-accent transition-colors"
                  >
                    {hasMultipleVariants ? 'Choose options' : 'Add To Cart'}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {hamperProduct && (
        <HamperOptionsModal
          product={hamperProduct}
          open={!!hamperProduct}
          onClose={() => setHamperProduct(null)}
        />
      )}
    </section>
  );
}
