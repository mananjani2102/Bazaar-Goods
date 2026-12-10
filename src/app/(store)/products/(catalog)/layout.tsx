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
    categories: facets.categories,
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
    <div className="divide-y divide-[#E6E3DB]">
      <div className="space-y-2.5 pb-4">
        <Skeleton className="h-4 w-24" />
        <Skeleton className="h-7 w-full" />
        <Skeleton className="h-7 w-4/5" />
        <Skeleton className="h-6 w-3/5" />
        <Skeleton className="h-7 w-3/4" />
      </div>
      <div className="space-y-2.5 py-4">
        <Skeleton className="h-4 w-16" />
        <Skeleton className="h-6 w-full" />
        <Skeleton className="h-6 w-5/6" />
        <Skeleton className="h-6 w-2/3" />
      </div>
      <div className="space-y-2.5 pt-4">
        <Skeleton className="h-4 w-24" />
        <div className="grid grid-cols-2 gap-2.5">
          <Skeleton className="h-9 w-full" />
          <Skeleton className="h-9 w-full" />
        </div>
        <div className="flex gap-2">
          <Skeleton className="h-8 flex-1" />
          <Skeleton className="h-8 w-16" />
        </div>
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
    <div className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
      <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:gap-6">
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
