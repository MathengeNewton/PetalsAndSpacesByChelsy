'use client';

import Link from 'next/link';

export default function PurpinkHero({ heroImageUrl }: { heroImageUrl?: string | null }) {
  return (
    <section className="relative overflow-hidden">
      {/* Purple hero banner - text left, image right (Purpink layout) */}
      <div className="bg-[var(--nav-deep-purple)] text-white">
        <div className="max-w-7xl mx-auto flex flex-col lg:flex-row min-h-[400px] lg:min-h-[480px]">
          {/* Left: text content */}
          <div className="flex-1 flex flex-col justify-center py-16 lg:py-24 px-4 sm:px-6 lg:px-12">
            <p className="text-white/80 text-sm uppercase tracking-wider mb-2">International Women&apos;s Day — March 8th</p>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold mb-4" style={{ fontFamily: 'Georgia, serif' }}>
              She Is Not Just One Thing.
            </h1>
            <p className="text-lg text-white/90 mb-2">
              She nurtures. She uplifts. She leads. She loves deeply.
            </p>
            <p className="text-white/90 mb-8">
              This International Women&apos;s Day — celebrate every side of her.
            </p>
            <Link
              href="/products"
              className="inline-block w-fit px-8 py-3 bg-white/20 hover:bg-white/30 text-white font-semibold rounded-lg transition-colors border border-white/40"
            >
              Celebrate Her →
            </Link>
          </div>
          {/* Right: hero image or placeholder */}
          <div className="flex-1 flex items-center justify-center p-4 lg:p-8">
            <div className="w-full max-w-lg aspect-[4/3] rounded-lg overflow-hidden bg-white/10 border-2 border-white/20">
              {heroImageUrl ? (
                <img
                  src={heroImageUrl}
                  alt="Celebrate her"
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center border-2 border-dashed border-white/30">
                  <span className="text-white/60 text-sm">Image placeholder</span>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
      {/* Secondary tagline strip */}
      <div className="bg-white py-6 px-4 text-center">
        <p className="text-shop-fg text-lg" style={{ fontFamily: 'Georgia, serif' }}>
          Wrapped with care, delivered with{' '}
          <span className="italic text-shop-accent underline decoration-shop-accent decoration-wavy decoration-2 underline-offset-2">happiness</span>
        </p>
      </div>
    </section>
  );
}
