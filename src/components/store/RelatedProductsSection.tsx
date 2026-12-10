import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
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
    <section
      aria-labelledby="related-products-heading"
      className="mt-16 border-t border-[#E6E3DB] pt-12"
    >
      <div className="mb-6 flex flex-wrap items-end justify-between gap-x-4 gap-y-2">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#1B4332]">
            MORE IN {category.toUpperCase()}
          </p>
          <h2
            id="related-products-heading"
            className="mt-1 text-2xl font-semibold tracking-[-0.02em] text-[#151513]"
          >
            Related products
          </h2>
        </div>

        <Link
          href={`/categories/${toCategorySlug(category)}`}
          className="group inline-flex shrink-0 items-center gap-1.5 text-sm font-medium text-[#1B4332] transition-colors duration-150 hover:text-[#133124]"
        >
          <span>View all in {category}</span>
          <ArrowRight
            className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-0.5 motion-reduce:transition-none motion-reduce:group-hover:translate-x-0"
            aria-hidden="true"
          />
        </Link>
      </div>

      <ProductGrid
        products={relatedProducts}
        columns={4}
        gapClassName="gap-5"
      />
    </section>
  );
}
