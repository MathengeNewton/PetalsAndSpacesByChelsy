'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { NAV_SECTIONS } from '../config/nav';
import MegaMenuPanel, { type CategoryWithFeatured } from './MegaMenuPanel';

const HOVER_OPEN_MS = 120;
const HOVER_CLOSE_MS = 180;

type ShopHeaderProps = {
  categories?: CategoryWithFeatured[];
  currentCategory?: string;
};

/* Gift box icon for logo */
function GiftBoxIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="20 12 20 22 4 22 4 12" />
      <rect x="2" y="7" width="20" height="5" />
      <line x1="12" y1="22" x2="12" y2="7" />
      <path d="M12 7H7.5a2.5 2.5 0 0 1 0-5C11 2 12 7 12 7z" />
      <path d="M12 7h4.5a2.5 2.5 0 0 0 0-5C13 2 12 7 12 7z" />
    </svg>
  );
}

export default function ShopHeader({ categories = [], currentCategory }: ShopHeaderProps) {
  const { itemCount } = useCart();
  const { customer, logout } = useAuth();
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState('');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);
  const openTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const closeTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const navRef = useRef<HTMLDivElement>(null);
  const accountDropdownRef = useRef<HTMLDivElement>(null);

  const clearOpenTimeout = useCallback(() => {
    if (openTimeoutRef.current) {
      clearTimeout(openTimeoutRef.current);
      openTimeoutRef.current = null;
    }
  }, []);
  const clearCloseTimeout = useCallback(() => {
    if (closeTimeoutRef.current) {
      clearTimeout(closeTimeoutRef.current);
      closeTimeoutRef.current = null;
    }
  }, []);

  const handleNavMouseEnter = useCallback(
    (sectionId: string) => {
      clearCloseTimeout();
      openTimeoutRef.current = setTimeout(() => setOpenDropdown(sectionId), HOVER_OPEN_MS);
    },
    [clearCloseTimeout],
  );
  const handleNavMouseLeave = useCallback(() => {
    clearOpenTimeout();
    closeTimeoutRef.current = setTimeout(() => setOpenDropdown(null), HOVER_CLOSE_MS);
  }, [clearOpenTimeout]);

  useEffect(() => {
    return () => {
      clearOpenTimeout();
      clearCloseTimeout();
    };
  }, [clearOpenTimeout, clearCloseTimeout]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      const target = e.target as Node;
      const inNav = navRef.current?.contains(target) ?? false;
      const inAccount = accountDropdownRef.current?.contains(target) ?? false;
      if (!inNav && !inAccount) setOpenDropdown(null);
    };
    document.addEventListener('click', handleClickOutside);
    return () => document.removeEventListener('click', handleClickOutside);
  }, []);

  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpenDropdown(null);
    };
    document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchQuery.trim();
    router.push(q ? `/products?q=${encodeURIComponent(q)}` : '/products');
  };

  const activeSection = openDropdown ? NAV_SECTIONS.find((s) => s.id === openDropdown) : null;

  return (
    <header className="sticky top-0 z-50">
      {/* Announcement bar - dark purple */}
      <div className="bg-[var(--nav-deep-purple)] text-white text-center py-1.5 px-4 text-sm">
        <span>Prefer to speak to us directly?</span>{' '}
        <a href="tel:0709953400" className="font-semibold hover:underline">Call 0709 953 400</a>
      </div>

      {/* Main header - white */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-14 lg:h-16 gap-3">
            <div className="flex items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={() => setMobileNavOpen(!mobileNavOpen)}
                className="p-2 -ml-2 text-shop-fg hover:text-shop-accent lg:hidden"
                aria-label="Menu"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                </svg>
              </button>
              <Link href="/" className="flex items-center gap-1.5">
                <GiftBoxIcon className="w-8 h-8 text-shop-accent shrink-0" />
                <span className="text-xl font-bold text-shop-accent uppercase tracking-tight">Petals and Spaces</span>
              </Link>
            </div>

            <form onSubmit={handleSearch} className="hidden sm:flex flex-1 max-w-md mx-4 lg:mx-8">
              <div className="relative w-full">
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search for cards, gifts and flowers..."
                  className="w-full px-4 py-2.5 pl-4 pr-10 rounded-full bg-gray-100 border-0 text-shop-fg placeholder-gray-500 text-sm focus:ring-2 focus:ring-shop-accent/30 focus:bg-white transition-colors"
                  aria-label="Search products"
                />
                <button type="submit" className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 text-gray-500 hover:text-shop-fg">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                </button>
              </div>
            </form>

            <nav className="flex items-center gap-2 sm:gap-4 shrink-0">
              {customer ? (
                <div className="relative" ref={accountDropdownRef}>
                  <button
                    type="button"
                    onClick={() => setOpenDropdown(openDropdown === 'account' ? null : 'account')}
                    className="text-sm font-medium text-shop-fg hover:text-shop-accent transition-colors"
                  >
                    {customer.name || customer.email} ▾
                  </button>
                  {openDropdown === 'account' && (
                    <div className="absolute right-0 top-full mt-1 py-1 bg-white rounded-lg shadow-lg border border-gray-200 min-w-[140px] z-50">
                      <Link href="/account" className="block px-4 py-2 text-sm text-shop-fg hover:bg-gray-50" onClick={() => setOpenDropdown(null)}>
                        My orders
                      </Link>
                      <button
                        type="button"
                        onClick={() => { logout(); setOpenDropdown(null); }}
                        className="block w-full text-left px-4 py-2 text-sm text-shop-fg hover:bg-gray-50"
                      >
                        Sign out
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <Link href="/login" className="text-sm font-medium text-shop-fg hover:text-shop-accent transition-colors">
                  Sign in / Register
                </Link>
              )}
              <Link href="/cart" className="relative p-2 text-shop-fg hover:text-shop-accent transition-colors">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
                </svg>
                {itemCount > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 bg-red-500 text-white text-[11px] font-semibold rounded-full flex items-center justify-center">
                    {itemCount}
                  </span>
                )}
              </Link>
            </nav>
          </div>

          {/* Mobile search */}
          <form onSubmit={handleSearch} className="sm:hidden pb-3">
            <div className="relative">
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search for cards, gifts and flowers..."
                className="w-full px-4 py-2.5 pl-4 pr-10 rounded-full bg-gray-100 border-0 text-shop-fg placeholder-gray-500 text-sm"
                aria-label="Search products"
              />
              <button type="submit" className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 text-gray-500">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </button>
            </div>
          </form>

          {/* Mega nav - desktop */}
          <div
            ref={navRef}
            className="hidden lg:block border-t border-gray-100 relative"
            onMouseEnter={clearCloseTimeout}
            onMouseLeave={handleNavMouseLeave}
          >
            <nav className="flex items-center gap-1 py-2" aria-label="Main">
              {NAV_SECTIONS.map((section) => {
                const isActive = currentCategory != null && (section.categorySlug === currentCategory || section.href === `/products/${currentCategory}`);
                const hasDropdown = section.columns && section.columns.length > 0;
                return (
                  <div key={section.id} className="relative">
                    {hasDropdown ? (
                      <Link
                        href={section.href}
                        onMouseEnter={() => handleNavMouseEnter(section.id)}
                        className={`flex items-center gap-0.5 px-3 py-2 text-sm font-medium rounded transition-colors ${
                          isActive ? 'text-shop-accent' : 'text-shop-fg hover:text-shop-accent'
                        }`}
                      >
                        {section.label}
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                        </svg>
                      </Link>
                    ) : (
                      <Link
                        href={section.href}
                        className={`flex items-center gap-0.5 px-3 py-2 text-sm font-medium rounded transition-colors ${
                          isActive ? 'text-shop-accent' : 'text-shop-fg hover:text-shop-accent'
                        }`}
                      >
                        {section.label}
                      </Link>
                    )}
                  </div>
                );
              })}
            </nav>
            {activeSection && (activeSection.columns?.length ?? 0) > 0 && (
              <MegaMenuPanel section={activeSection} categories={categories} />
            )}
          </div>

          {/* Mobile nav drawer */}
          {mobileNavOpen && (
            <div className="lg:hidden absolute inset-x-0 top-full bg-white border-b border-gray-200 shadow-lg py-4 max-h-[70vh] overflow-y-auto">
              <div className="flex flex-col gap-0 px-4">
                {NAV_SECTIONS.map((section) => {
                  const hasColumns = section.columns && section.columns.length > 0;
                  return (
                    <div key={section.id} className="border-b border-gray-100 last:border-0">
                      {hasColumns ? (
                        <div className="py-2">
                          <Link
                            href={section.href}
                            onClick={() => setMobileNavOpen(false)}
                            className="block text-sm font-semibold text-shop-fg hover:text-shop-accent py-1"
                          >
                            {section.label}
                          </Link>
                          <ul className="pl-3 mt-1 space-y-0.5">
                            {section.columns!.flatMap((col) =>
                              col.links.map((link) => (
                                <li key={link.href + link.label}>
                                  <Link
                                    href={link.href}
                                    onClick={() => setMobileNavOpen(false)}
                                    className="text-sm text-shop-muted hover:text-shop-accent py-0.5 block"
                                  >
                                    {link.label}
                                  </Link>
                                </li>
                              )),
                            )}
                          </ul>
                        </div>
                      ) : (
                        <Link
                          href={section.href}
                          onClick={() => setMobileNavOpen(false)}
                          className="block py-2 text-sm font-medium text-shop-fg hover:text-shop-accent"
                        >
                          {section.label}
                        </Link>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
