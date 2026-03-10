'use client';

import { useEffect, useState, useMemo } from 'react';
import Link from 'next/link';
import ShopHeader from './ShopHeader';
import HamperOptionsModal, { type HamperProduct } from './HamperOptionsModal';

const PRICE_SLIDER_MAX = 100000;
const OCCASION_OPTIONS = [
  { value: 'celebration', label: 'Celebration' },
  { value: 'teachers-day', label: 'Teachers Day' },
  { value: 'romantic', label: 'Romantic' },
  { value: 'baby', label: 'New Baby' },
  { value: 'condolence', label: 'Condolence' },
  { value: 'get-well', label: 'Get Well Soon' },
  { value: 'thank-you', label: 'Thank You' },
  { value: 'anniversary', label: 'Anniversary' },
  { value: 'wedding', label: 'Wedding' },
  { value: 'graduation', label: 'Graduation' },
];
const COLOR_OPTIONS = [
  { value: 'beige', label: 'Beige', hex: '#C4A574' },
  { value: 'black', label: 'Black', hex: '#1a1a1a' },
  { value: 'blue', label: 'Blue', hex: '#2563eb' },
  { value: 'brown', label: 'Brown', hex: '#78350f' },
  { value: 'gray', label: 'Gray', hex: '#6b7280' },
  { value: 'green', label: 'Green', hex: '#16a34a' },
  { value: 'pink', label: 'Pink', hex: '#ec4899' },
  { value: 'red', label: 'Red', hex: '#dc2626' },
  { value: 'white', label: 'White', hex: '#f5f5f5' },
  { value: 'yellow', label: 'Yellow', hex: '#eab308' },
];
type SortOption = 'featured' | 'price-asc' | 'price-desc' | 'newest';

type Category = {
  id: string;
  name: string;
  slug: string;
  featuredProducts?: Array<{ id: string; slug: string; title: string; listPrice: number | null; imageUrl: string | null }>;
};
type Supplier = { id: string; name: string };

type ProductsListingProps = {
  initialCategorySlug?: string | null;
  initialSearch?: string;
  initialMinPrice?: number;
  initialMaxPrice?: number;
  initialOccasion?: string | null;
  initialRecipient?: string | null;
};

export default function ProductsListing({
  initialCategorySlug = null,
  initialSearch = '',
  initialMinPrice,
  initialMaxPrice,
  initialOccasion = null,
  initialRecipient = null,
}: ProductsListingProps) {
  const apiUrl = useMemo(() => process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3004', []);
  const tenantId = useMemo(() => process.env.NEXT_PUBLIC_STORE_TENANT_ID || '00000000-0000-0000-0000-000000000001', []);

  const [products, setProducts] = useState<any[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState(initialSearch);
  const [searchInput, setSearchInput] = useState(initialSearch);
  const [categorySlug, setCategorySlug] = useState<string | null>(initialCategorySlug ?? null);
  const [supplierId, setSupplierId] = useState<string>('');
  const [occasion, setOccasion] = useState<string | null>(initialOccasion ?? null);
  const [recipient, setRecipient] = useState<string | null>(initialRecipient ?? null);
  const [color, setColor] = useState<string | null>(null);
  const [sort, setSort] = useState<SortOption>('featured');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [filterCategoryOpen, setFilterCategoryOpen] = useState(true);
  const [filterOccasionOpen, setFilterOccasionOpen] = useState(true);
  const [filterPriceOpen, setFilterPriceOpen] = useState(true);
  const [filterColorOpen, setFilterColorOpen] = useState(true);
  const [priceSliderMin, setPriceSliderMin] = useState(0);
  const [priceSliderMax, setPriceSliderMax] = useState(PRICE_SLIDER_MAX);
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({ page: 1, total: 0, totalPages: 1, limit: 12 });
  const [hamperModalProduct, setHamperModalProduct] = useState<HamperProduct | null>(null);

  useEffect(() => {
    if (initialCategorySlug !== undefined) setCategorySlug(initialCategorySlug);
    if (initialSearch !== undefined) {
      setSearch(initialSearch);
      setSearchInput(initialSearch);
    }
    if (initialMinPrice != null) {
      setPriceSliderMin(initialMinPrice);
      setPriceSliderMax(initialMaxPrice ?? PRICE_SLIDER_MAX);
    }
    if (initialOccasion !== undefined) setOccasion(initialOccasion);
    if (initialRecipient !== undefined) setRecipient(initialRecipient);
  }, [initialCategorySlug, initialSearch, initialMinPrice, initialMaxPrice, initialOccasion, initialRecipient]);

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const res = await fetch(`${apiUrl}/store/categories?tenantId=${tenantId}&withFeatured=true`);
        if (res.ok) {
          const data = await res.json();
          setCategories(data);
        }
      } catch (e) {
        console.error('Failed to fetch categories', e);
      }
    };
    fetchCategories();
  }, [apiUrl, tenantId]);

  useEffect(() => {
    const fetchProducts = async () => {
      setLoading(true);
      try {
        const params = new URLSearchParams();
        params.set('tenantId', tenantId);
        params.set('page', String(page));
        params.set('limit', '12');
        if (search) params.set('search', search);
        if (categorySlug) params.set('categorySlug', categorySlug);
        if (priceSliderMin > 0 || priceSliderMax < PRICE_SLIDER_MAX) {
          params.set('minPrice', String(priceSliderMin));
          params.set('maxPrice', String(priceSliderMax));
        }
        if (supplierId) params.set('supplierId', supplierId);
        if (occasion) params.set('occasion', occasion);
        if (recipient) params.set('recipient', recipient);
        if (color) params.set('color', color);
        if (sort && sort !== 'featured') params.set('sort', sort);

        const res = await fetch(`${apiUrl}/store/products?${params.toString()}`);
        const data = await res.json();
        setProducts(data.products || []);
        setPagination(data.pagination || { page: 1, total: 0, totalPages: 1, limit: 12 });
        if (data.products?.length) {
          const uniqueSuppliers = Array.from(
            new Map(data.products.map((p: any) => [p.supplier?.id, p.supplier]).filter(([, s]: [string, Supplier | undefined]) => s))
          ).map(([, s]) => s) as Supplier[];
          setSuppliers(uniqueSuppliers);
        }
      } catch (e) {
        console.error('Failed to fetch products', e);
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
  }, [apiUrl, tenantId, page, search, categorySlug, priceSliderMin, priceSliderMax, supplierId, occasion, recipient, color, sort]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setSearch(searchInput.trim());
    setPage(1);
  };

  const num = (v: unknown): number =>
    typeof v === 'number' ? v : typeof v === 'object' && v != null && 'toString' in v ? Number((v as { toString(): string }).toString()) : Number(v);

  return (
    <div className="min-h-screen bg-white">
      <ShopHeader categories={categories} currentCategory={categorySlug || undefined} />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <nav className="mb-6 text-sm text-shop-muted">
          <Link href="/" className="hover:text-shop-fg transition-colors">Home</Link>
          <span className="mx-2">›</span>
          <Link href="/products" className="hover:text-shop-fg transition-colors">Products</Link>
          {categorySlug && (
            <>
              <span className="mx-2">›</span>
              <span className="text-shop-fg capitalize">{categorySlug.replace(/-/g, ' ')}</span>
            </>
          )}
        </nav>

        <div className="flex flex-col lg:flex-row gap-8">
          <aside className="lg:w-72 shrink-0">
            <div className="bg-shop-card rounded-xl border border-shop-border overflow-hidden">
              <div className="flex items-center gap-2 px-4 py-3 border-b border-shop-border">
                <svg className="w-5 h-5 text-shop-muted" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" />
                </svg>
                <span className="font-semibold text-shop-fg">Filter</span>
                <span className="text-sm text-shop-muted ml-auto">
                  {pagination.total} {pagination.total === 1 ? 'product' : 'products'}
                </span>
              </div>
              <div className="p-4 space-y-0">
                <form onSubmit={handleSearch} className="pb-4 mb-4 border-b border-shop-border">
                  <input
                    type="text"
                    value={searchInput}
                    onChange={(e) => setSearchInput(e.target.value)}
                    placeholder="Search products..."
                    className="w-full px-3 py-2 bg-shop-bg border border-shop-border rounded-lg text-sm text-shop-fg placeholder-shop-muted focus:outline-none focus:ring-2 focus:ring-shop-accent"
                  />
                  <button type="submit" className="sr-only">Search</button>
                </form>

                {/* Category - collapsible */}
                <div className="border-b border-shop-border">
                  <button
                    type="button"
                    onClick={() => setFilterCategoryOpen(!filterCategoryOpen)}
                    className="flex items-center justify-between w-full py-3 text-left"
                  >
                    <span className="text-sm font-semibold text-shop-fg">Category</span>
                    <span className="text-shop-muted">{filterCategoryOpen ? '−' : '+'}</span>
                  </button>
                  {filterCategoryOpen && (
                    <div className="pb-3 space-y-1">
                      <Link
                        href="/products"
                        className={`block w-full text-left px-2 py-1.5 rounded text-sm transition-colors ${
                          !categorySlug ? 'bg-shop-accent/15 text-shop-accent font-medium' : 'text-shop-fg hover:bg-shop-border/50'
                        }`}
                      >
                        All
                      </Link>
                      {categories.map((cat) => (
                        <Link
                          key={cat.id}
                          href={`/products/${cat.slug}`}
                          className={`block w-full text-left px-2 py-1.5 rounded text-sm transition-colors ${
                            categorySlug === cat.slug ? 'bg-shop-accent/15 text-shop-accent font-medium' : 'text-shop-fg hover:bg-shop-border/50'
                          }`}
                        >
                          {cat.name}
                        </Link>
                      ))}
                    </div>
                  )}
                </div>

                {/* Occasion - collapsible with checkboxes */}
                <div className="border-b border-shop-border">
                  <button
                    type="button"
                    onClick={() => setFilterOccasionOpen(!filterOccasionOpen)}
                    className="flex items-center justify-between w-full py-3 text-left"
                  >
                    <span className="text-sm font-semibold text-shop-fg">Occasion</span>
                    <span className="text-shop-muted">{filterOccasionOpen ? '−' : '+'}</span>
                  </button>
                  {filterOccasionOpen && (
                    <div className="pb-3 space-y-2">
                      {OCCASION_OPTIONS.map((opt) => (
                        <label key={opt.value} className="flex items-center gap-2 cursor-pointer group">
                          <input
                            type="checkbox"
                            checked={occasion === opt.value}
                            onChange={() => {
                              setOccasion(occasion === opt.value ? null : opt.value);
                              setPage(1);
                            }}
                            className="rounded border-shop-border text-shop-accent focus:ring-shop-accent"
                          />
                          <span className="text-sm text-shop-fg group-hover:text-shop-accent">{opt.label}</span>
                        </label>
                      ))}
                    </div>
                  )}
                </div>

                {/* Price - collapsible with slider */}
                <div className="border-b border-shop-border">
                  <button
                    type="button"
                    onClick={() => setFilterPriceOpen(!filterPriceOpen)}
                    className="flex items-center justify-between w-full py-3 text-left"
                  >
                    <span className="text-sm font-semibold text-shop-fg">Price</span>
                    <span className="text-shop-muted">{filterPriceOpen ? '−' : '+'}</span>
                  </button>
                  {filterPriceOpen && (
                    <div className="pb-4">
                      <p className="text-xs text-shop-muted mb-3">
                        The highest price is KSh{PRICE_SLIDER_MAX.toLocaleString()}.
                      </p>
                      <div className="space-y-2">
                        <input
                          type="range"
                          min={0}
                          max={PRICE_SLIDER_MAX}
                          step={100}
                          value={priceSliderMin}
                          onChange={(e) => {
                            const v = Number(e.target.value);
                            setPriceSliderMin(Math.min(v, priceSliderMax - 100));
                            setPage(1);
                          }}
                          className="w-full h-2 bg-shop-border rounded-lg appearance-none cursor-pointer accent-shop-accent"
                        />
                        <input
                          type="range"
                          min={0}
                          max={PRICE_SLIDER_MAX}
                          step={100}
                          value={priceSliderMax}
                          onChange={(e) => {
                            const v = Number(e.target.value);
                            setPriceSliderMax(Math.max(v, priceSliderMin + 100));
                            setPage(1);
                          }}
                          className="w-full h-2 bg-shop-border rounded-lg appearance-none cursor-pointer accent-shop-accent"
                        />
                      </div>
                      <p className="text-xs text-shop-fg mt-2">
                        KSh {priceSliderMin.toLocaleString()} – KSh {priceSliderMax.toLocaleString()}
                      </p>
                    </div>
                  )}
                </div>

                {/* Color - collapsible with swatches */}
                <div className="border-b border-shop-border">
                  <button
                    type="button"
                    onClick={() => setFilterColorOpen(!filterColorOpen)}
                    className="flex items-center justify-between w-full py-3 text-left"
                  >
                    <span className="text-sm font-semibold text-shop-fg">Color</span>
                    <span className="text-shop-muted">{filterColorOpen ? '−' : '+'}</span>
                  </button>
                  {filterColorOpen && (
                    <div className="pb-3 flex flex-wrap gap-2">
                      {COLOR_OPTIONS.map((opt) => (
                        <button
                          key={opt.value}
                          type="button"
                          onClick={() => {
                            setColor(color === opt.value ? null : opt.value);
                            setPage(1);
                          }}
                          className={`relative w-8 h-8 rounded-full border-2 transition-all ${
                            color === opt.value
                              ? 'border-shop-accent ring-2 ring-shop-accent/30'
                              : 'border-gray-200 hover:border-shop-muted'
                          }`}
                          style={{ backgroundColor: opt.hex }}
                          title={opt.label}
                          aria-label={opt.label}
                        >
                          {color === opt.value && (
                            <span className="absolute inset-0 flex items-center justify-center text-white text-xs font-bold drop-shadow">
                              ✓
                            </span>
                          )}
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {suppliers.length > 0 && (
                  <div className="pt-4">
                    <h3 className="text-sm font-semibold text-shop-fg mb-2">Brand</h3>
                    <select
                      value={supplierId}
                      onChange={(e) => { setSupplierId(e.target.value); setPage(1); }}
                      className="w-full px-3 py-2 bg-shop-bg border border-shop-border rounded-lg text-sm text-shop-fg focus:outline-none focus:ring-2 focus:ring-shop-accent"
                    >
                      <option value="">All</option>
                      {suppliers.map((s) => (
                        <option key={s.id} value={s.id}>{s.name}</option>
                      ))}
                    </select>
                  </div>
                )}
              </div>
            </div>
          </aside>

          <div className="flex-1 min-w-0">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
              <h2 className="text-xl font-bold text-shop-fg">
                {categorySlug ? (categories.find((c) => c.slug === categorySlug)?.name || categorySlug) : 'All Products'}
              </h2>
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2">
                  <span className="text-sm text-shop-muted">Sort by:</span>
                  <select
                    value={sort}
                    onChange={(e) => { setSort(e.target.value as SortOption); setPage(1); }}
                    className="px-3 py-2 bg-shop-card border border-shop-border rounded-lg text-sm text-shop-fg focus:outline-none focus:ring-2 focus:ring-shop-accent"
                  >
                    <option value="featured">Featured</option>
                    <option value="newest">Newest</option>
                    <option value="price-asc">Price: low to high</option>
                    <option value="price-desc">Price: high to low</option>
                  </select>
                </div>
                <div className="flex items-center border border-shop-border rounded-lg overflow-hidden">
                  <button
                    type="button"
                    onClick={() => setViewMode('grid')}
                    className={`p-2 ${viewMode === 'grid' ? 'bg-shop-accent text-white' : 'bg-shop-card text-shop-muted hover:text-shop-fg'}`}
                    aria-label="Grid view"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
                    </svg>
                  </button>
                  <button
                    type="button"
                    onClick={() => setViewMode('list')}
                    className={`p-2 ${viewMode === 'list' ? 'bg-shop-accent text-white' : 'bg-shop-card text-shop-muted hover:text-shop-fg'}`}
                    aria-label="List view"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 10h16M4 14h16M4 18h16" />
                    </svg>
                  </button>
                </div>
              </div>
            </div>

            {loading ? (
              <div className="flex items-center justify-center py-24">
                <div className="animate-spin rounded-full h-12 w-12 border-2 border-shop-accent border-t-transparent" />
              </div>
            ) : products.length === 0 ? (
              <div className="text-center py-24 bg-shop-card rounded-xl border border-shop-border">
                <p className="text-shop-muted mb-4">No products found</p>
                <Link
                  href="/products"
                  className="inline-block px-4 py-2 bg-shop-accent text-white rounded-lg font-medium hover:bg-shop-accent-hover transition-colors"
                >
                  Clear filters
                </Link>
              </div>
            ) : (
              <>
                <div
                  className={
                    viewMode === 'list'
                      ? 'flex flex-col gap-4'
                      : 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6'
                  }
                >
                  {products.map((product) => {
                    const variants = product.variants ?? [];
                    const hasMultipleVariants = variants.length > 1;
                    const displayPrice = hasMultipleVariants && variants[0]?.price != null
                      ? num(variants[0].price)
                      : num(product.listPrice ?? product.price);
                    const mediaBlock = (
                      <div className="aspect-square bg-shop-bg relative overflow-hidden">
                        {product.images?.[0]?.media ? (
                          <img
                            src={product.images[0].media.url}
                            alt={product.title}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                          />
                        ) : (
                          <div className="w-full h-full flex flex-col items-center justify-center bg-shop-placeholder">
                            <svg className="w-14 h-14 text-shop-placeholder-fg mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14" />
                            </svg>
                            <span className="text-xs font-medium text-shop-placeholder-fg uppercase tracking-wider">
                              {product.title?.slice(0, 1) || '?'}
                            </span>
                          </div>
                        )}
                        <span className="absolute top-3 right-3 px-2 py-1 bg-green-500/90 text-white text-xs font-semibold rounded">
                          Available
                        </span>
                      </div>
                    );
                    return (
                      <div
                        key={product.id}
                        className={`group bg-shop-card rounded-xl border border-shop-border overflow-hidden hover:border-shop-muted transition-all ${
                          viewMode === 'list' ? 'flex flex-row' : 'flex flex-col'
                        }`}
                      >
                        <Link href={`/p/${product.slug}`} className={viewMode === 'list' ? 'flex flex-1 min-w-0 flex-row' : 'flex flex-1 flex-col min-h-0'}>
                          <div className={viewMode === 'list' ? 'w-48 shrink-0 aspect-square' : ''}>
                            {mediaBlock}
                          </div>
                          <div className={viewMode === 'list' ? 'p-4 flex-1 min-w-0 flex flex-col justify-center' : 'p-4'}>
                            <h3 className="font-semibold text-shop-fg mb-1 line-clamp-1 group-hover:text-shop-accent transition-colors">
                              {product.title}
                            </h3>
                            <p className="text-sm text-shop-muted line-clamp-2 mb-3">{product.description}</p>
                            <p className="text-lg font-bold text-shop-fg mb-3">
                              {hasMultipleVariants ? 'From ' : ''}KSh{displayPrice.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                            </p>
                            {product.priceDisclaimer && (
                              <p className="text-xs text-shop-muted mt-1 mb-3">{product.priceDisclaimer}</p>
                            )}
                            {!hasMultipleVariants && (
                              <span className="block w-full py-2.5 rounded-lg bg-gradient-floral text-white font-medium hover:opacity-95 transition-opacity text-center">
                                View details
                              </span>
                            )}
                          </div>
                        </Link>
                        {hasMultipleVariants && (
                          <div className="p-4 pt-0">
                            <button
                              type="button"
                              onClick={() => setHamperModalProduct(product as HamperProduct)}
                              className="w-full py-2.5 rounded-lg bg-gradient-floral text-white font-medium hover:opacity-95 transition-opacity"
                            >
                              Choose options
                            </button>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
                {hamperModalProduct && (
                  <HamperOptionsModal
                    product={hamperModalProduct}
                    open={!!hamperModalProduct}
                    onClose={() => setHamperModalProduct(null)}
                  />
                )}

                {pagination.totalPages > 1 && (
                  <div className="flex items-center justify-center gap-4 mt-8">
                    <button
                      onClick={() => setPage((p) => Math.max(1, p - 1))}
                      disabled={page <= 1}
                      className="px-4 py-2 bg-shop-card border border-shop-border rounded-lg text-shop-fg font-medium hover:bg-shop-border/50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                    >
                      Previous
                    </button>
                    <span className="text-shop-muted">
                      Page {page} of {pagination.totalPages}
                    </span>
                    <button
                      onClick={() => setPage((p) => Math.min(pagination.totalPages, p + 1))}
                      disabled={page >= pagination.totalPages}
                      className="px-4 py-2 bg-shop-card border border-shop-border rounded-lg text-shop-fg font-medium hover:bg-shop-border/50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                    >
                      Next
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
