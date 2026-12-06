import Link from 'next/link';
import { getCachedRelatedProducts } from '@/lib/storefront-cache';
import { toCategorySlug } from '@/lib/slug';
import { ProductGrid } from './ProductGrid';

export interface RelatedProductsSectionProps {
  productId: string;
  category: string;
}

export async function RelatedProductsSection({
  productId,
  category,
}: RelatedProductsSectionProps) {
  let relatedProducts = [];
  try {
    relatedProducts = await getCachedRelatedProducts(productId, category, 4);
  } catch {
    return null;
  }

  if (relatedProducts.length === 0) {
    return null;
  }

  return (
    <section className="space-y-4 border-t border-border pt-10">
      <div className="flex items-center justify-between gap-4">
        <h2 className="text-xl font-semibold tracking-tight text-foreground">
          Related in {category}
        </h2>
        <Link
          href={`/categories/${toCategorySlug(category)}`}
          className="text-sm font-medium text-accent transition-colors duration-150 hover:underline"
        >
          View category
        </Link>
      </div>

      <ProductGrid products={relatedProducts} columns={4} />
    </section>
  );
}
