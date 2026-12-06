import { cn } from '@/lib/cn';
import type { SerializedProduct } from '@/types';
import { ProductCard } from './ProductCard';

export interface ProductGridProps {
  products: SerializedProduct[];
  columns?: 3 | 4;
  className?: string;
}

export function ProductGrid({
  products,
  columns = 3,
  className,
}: ProductGridProps) {
  const gridCols =
    columns === 4
      ? 'grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4'
      : 'grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3';

  return (
    <div className={cn('grid', gridCols, className)}>
      {products.map((product) => (
        <ProductCard key={product.id} product={product} />
      ))}
    </div>
  );
}
