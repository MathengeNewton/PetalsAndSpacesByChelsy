'use client';

import { Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import ProductsListing from '../components/ProductsListing';

function ProductsContent() {
  const searchParams = useSearchParams();
  const q = searchParams.get('q') ?? '';
  const cat = searchParams.get('cat') ?? null;
  const minPrice = searchParams.get('minPrice');
  const maxPrice = searchParams.get('maxPrice');
  const occasion = searchParams.get('occasion') ?? null;
  const recipient = searchParams.get('recipient') ?? null;

  return (
    <ProductsListing
      initialSearch={q}
      initialCategorySlug={cat}
      initialMinPrice={minPrice ? parseFloat(minPrice) : undefined}
      initialMaxPrice={maxPrice ? parseFloat(maxPrice) : undefined}
      initialOccasion={occasion}
      initialRecipient={recipient}
    />
  );
}

export default function ProductsPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-white flex items-center justify-center"><div className="animate-spin rounded-full h-10 w-10 border-2 border-shop-accent border-t-transparent" /></div>}>
      <ProductsContent />
    </Suspense>
  );
}
