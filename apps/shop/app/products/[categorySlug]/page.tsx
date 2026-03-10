'use client';

import { useParams, useSearchParams } from 'next/navigation';
import ProductsListing from '../../components/ProductsListing';

export default function CategoryProductsPage() {
  const params = useParams();
  const searchParams = useSearchParams();
  const categorySlug = params.categorySlug as string;
  const occasion = searchParams.get('occasion') ?? null;
  const recipient = searchParams.get('recipient') ?? null;

  return (
    <ProductsListing
      initialCategorySlug={categorySlug}
      initialOccasion={occasion}
      initialRecipient={recipient}
    />
  );
}
