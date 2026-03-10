'use client';

import { useState } from 'react';
import Link from 'next/link';

export default function ShopFooter() {
  const [email, setEmail] = useState('');

  const handleNewsletterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Placeholder - wire to your newsletter API
    setEmail('');
  };

  return (
    <footer className="bg-[var(--footer-magenta)] text-white mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
        {/* Newsletter - Join the family */}
        <div className="mb-12 lg:mb-16">
          <h3 className="text-xl font-bold mb-2">Join the family</h3>
          <p className="text-white/90 text-sm mb-4 max-w-xl">
            Sign up for Petals and Spaces exclusives — insider deals, expert gifting tips, and our favorite picks each week.
          </p>
          <form onSubmit={handleNewsletterSubmit} className="flex flex-wrap gap-2 max-w-md">
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email"
              className="flex-1 min-w-[200px] px-4 py-2.5 rounded bg-white/10 border border-white/30 text-white placeholder-white/60 text-sm focus:outline-none focus:ring-2 focus:ring-white/40 focus:border-white/50"
            />
            <button
              type="submit"
              className="px-6 py-2.5 bg-white text-[var(--footer-magenta)] font-semibold rounded hover:bg-white/90 transition-colors text-sm"
            >
              Sign Up
            </button>
          </form>
          <p className="text-white/70 text-xs mt-2">
            By subscribing you agree to the{' '}
            <Link href="/terms" className="underline hover:text-white">Terms of Use</Link>
            {' '}&{' '}
            <Link href="/privacy" className="underline hover:text-white">Privacy Policy</Link>.
          </p>
        </div>

        {/* Links grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-12">
          <div>
            <h4 className="font-semibold mb-3 text-sm uppercase tracking-wider">Help</h4>
            <ul className="space-y-2">
              <li><Link href="/products" className="text-white/90 hover:text-white text-sm">Our Reviews</Link></li>
              <li><Link href="/contact" className="text-white/90 hover:text-white text-sm">How to Order</Link></li>
              <li><Link href="/contact" className="text-white/90 hover:text-white text-sm">FAQ</Link></li>
              <li><Link href="/contact" className="text-white/90 hover:text-white text-sm">Contact Us</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="font-semibold mb-3 text-sm uppercase tracking-wider">Company</h4>
            <ul className="space-y-2">
              <li><Link href="/about" className="text-white/90 hover:text-white text-sm">Our Story</Link></li>
              <li><Link href="/contact" className="text-white/90 hover:text-white text-sm">Shop Locations</Link></li>
              <li><Link href="/products" className="text-white/90 hover:text-white text-sm">Our Reviews</Link></li>
              <li><Link href="/contact" className="text-white/90 hover:text-white text-sm">Careers</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="font-semibold mb-3 text-sm uppercase tracking-wider">Shop</h4>
            <ul className="space-y-2">
              <li><Link href="/products/flowers" className="text-white/90 hover:text-white text-sm">Flowers</Link></li>
              <li><Link href="/products" className="text-white/90 hover:text-white text-sm">Scented Candles</Link></li>
              <li><Link href="/products" className="text-white/90 hover:text-white text-sm">Chocolates</Link></li>
              <li><Link href="/products" className="text-white/90 hover:text-white text-sm">Cards</Link></li>
              <li><Link href="/contact" className="text-white/90 hover:text-white text-sm">Corporate Gifts</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="font-semibold mb-3 text-sm uppercase tracking-wider">Follow Us</h4>
            <div className="flex gap-4">
              <a href="https://instagram.com" target="_blank" rel="noopener noreferrer" className="text-white/90 hover:text-white" aria-label="Instagram">
                <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073z"/></svg>
              </a>
              <a href="https://tiktok.com" target="_blank" rel="noopener noreferrer" className="text-white/90 hover:text-white" aria-label="TikTok">
                <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24"><path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z"/></svg>
              </a>
            </div>
          </div>
        </div>

        <div className="mt-12 pt-8 border-t border-white/20 text-center text-sm text-white/80 space-y-1">
          <p>© {new Date().getFullYear()} Petals and Spaces by Chelsy. All rights reserved.</p>
          <p>Built at MangoSeason Labs.</p>
        </div>
      </div>
    </footer>
  );
}
