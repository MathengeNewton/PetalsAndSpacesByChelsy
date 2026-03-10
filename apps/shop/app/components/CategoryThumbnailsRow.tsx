'use client';

import Link from 'next/link';

type Category = { id: string; name: string; slug: string; imageUrl?: string | null; href?: string };

export default function CategoryThumbnailsRow({ categories }: { categories: Category[] }) {
  if (categories.length === 0) return null;

  return (
    <section className="py-6 px-4 sm:px-6 lg:px-8 bg-white" aria-label="Shop by category">
      <div className="max-w-7xl mx-auto">
        <div className="horizontal-scroll flex gap-6 pb-2 overflow-x-auto">
          {categories.map((cat) => (
            <Link
              key={cat.id}
              href={cat.href ?? `/products/${cat.slug}`}
              className="group shrink-0 flex flex-col items-center gap-2"
            >
              <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-full overflow-hidden bg-gray-100 border-2 border-gray-200 group-hover:border-shop-accent transition-colors">
                {cat.imageUrl ? (
                  <img
                    src={cat.imageUrl}
                    alt={cat.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-shop-muted text-lg sm:text-xl font-semibold">
                    {cat.name.slice(0, 1).toUpperCase()}
                  </div>
                )}
              </div>
              <span className="text-xs sm:text-sm font-medium text-shop-fg text-center max-w-[80px] sm:max-w-[96px] line-clamp-2 group-hover:text-shop-accent transition-colors">
                {cat.name}
              </span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
