import { Suspense } from 'react';
import { CollapsiblePanel } from '@/components/store/CollapsiblePanel';
import {
  ProductsSidebar,
  type ProductsSidebarProps,
} from '@/components/store/ProductsSidebar';
import { Skeleton } from '@/components/ui/Skeleton';
import { getCachedCatalogFacets } from '@/lib/storefront-cache';

async function getProductSidebarFacets(): Promise<ProductsSidebarProps> {
  const facets = await getCachedCatalogFacets();

  return {
    categories: facets.categories.map((category) => category.name),
    subCategories: facets.categories.flatMap((category) =>
      category.subCategories.map((subCategory) => ({
        category: category.name,
        subCategory: subCategory.name,
      }))
    ),
    brands: facets.brands,
    minPrice: facets.minPrice,
    maxPrice: facets.maxPrice,
  };
}

async function ProductsSidebarLoader() {
  const facets = await getProductSidebarFacets();
  return <ProductsSidebar {...facets} />;
}

function ProductsSidebarSkeleton() {
  return (
    <div className="space-y-5">
      <div className="space-y-2">
        <Skeleton className="h-3 w-20" />
        <Skeleton className="h-6 w-full" />
        <Skeleton className="h-6 w-4/5" />
        <Skeleton className="h-6 w-3/4" />
      </div>
      <div className="space-y-2 border-t border-border pt-4">
        <Skeleton className="h-3 w-16" />
        <Skeleton className="h-6 w-full" />
        <Skeleton className="h-6 w-2/3" />
      </div>
      <div className="space-y-2 border-t border-border pt-4">
        <Skeleton className="h-3 w-24" />
        <div className="grid grid-cols-2 gap-2">
          <Skeleton className="h-9 w-full" />
          <Skeleton className="h-9 w-full" />
        </div>
        <Skeleton className="h-8 w-full" />
      </div>
    </div>
  );
}

export default function ProductsLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-6 lg:flex-row lg:items-start">
        <CollapsiblePanel title="Filters">
          <Suspense fallback={<ProductsSidebarSkeleton />}>
            <ProductsSidebarLoader />
          </Suspense>
        </CollapsiblePanel>
        <div className="min-w-0 flex-1">{children}</div>
      </div>
    </div>
  );
}
