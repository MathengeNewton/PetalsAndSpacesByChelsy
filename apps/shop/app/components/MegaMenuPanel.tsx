'use client';

import Link from 'next/link';
import type { NavSection } from '../config/nav';

export type CategoryWithFeatured = {
  id: string;
  name: string;
  slug: string;
  featuredProducts?: Array<{
    id: string;
    slug: string;
    title: string;
    listPrice: number | null;
    imageUrl: string | null;
  }>;
};

type MegaMenuPanelProps = {
  section: NavSection;
  categories: CategoryWithFeatured[];
};

export default function MegaMenuPanel({ section, categories }: MegaMenuPanelProps) {
  const featuredProducts = section.categorySlug
    ? categories.find((c) => c.slug === section.categorySlug)?.featuredProducts ?? []
    : [];
  const hasColumns = section.columns && section.columns.length > 0;
  const hasFeatured = featuredProducts.length > 0;

  return (
    <div
      className="absolute left-0 right-0 top-full pt-0 z-40 bg-white border-t border-gray-200 shadow-lg transition-opacity duration-150 ease-out"
      role="menu"
      aria-label={`${section.label} submenu`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div
          className={`grid gap-8 ${
            hasFeatured
              ? 'grid-cols-[repeat(auto-fill,minmax(160px,1fr))_minmax(240px,300px)]'
              : 'grid-cols-[repeat(auto-fill,minmax(160px,1fr))]'
          }`}
        >
          {hasColumns &&
            section.columns!.map((col) => (
              <div key={col.heading}>
                <h3 className="text-xs font-semibold uppercase tracking-wider text-gray-500 mb-3">
                  {col.heading}
                </h3>
                <ul className="space-y-1.5">
                  {col.links.map((link) => (
                    <li key={link.href + link.label}>
                      <Link
                        href={link.href}
                        className="text-sm text-shop-fg hover:text-shop-accent transition-colors"
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          {hasFeatured && (
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-gray-500 mb-3">
                Our Favs!
              </h3>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-1">
                {featuredProducts.slice(0, 4).map((p) => (
                  <Link
                    key={p.id}
                    href={`/p/${p.slug}`}
                    className="group flex gap-3 rounded-lg border border-gray-100 p-2 hover:border-shop-accent/30 hover:bg-gray-50/50 transition-colors"
                  >
                    <div className="h-14 w-14 shrink-0 overflow-hidden rounded-md bg-gray-100">
                      {p.imageUrl ? (
                        <img
                          src={p.imageUrl}
                          alt=""
                          className="h-full w-full object-cover group-hover:scale-105 transition-transform"
                        />
                      ) : (
                        <div className="h-full w-full flex items-center justify-center text-gray-400 text-lg font-semibold">
                          {p.title.slice(0, 1)}
                        </div>
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium text-shop-fg line-clamp-2 group-hover:text-shop-accent">
                        {p.title}
                      </p>
                      {p.listPrice != null && (
                        <p className="text-xs text-shop-muted mt-0.5">
                          KSh{p.listPrice.toLocaleString()}
                        </p>
                      )}
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
