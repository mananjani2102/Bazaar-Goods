import { Skeleton } from '@/components/ui/Skeleton';

export default function ProductDetailLoading() {
  return (
    <div
      className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8"
      aria-label="Loading product details"
    >
      <div className="flex items-center gap-3 border-b border-[#EFECE6] pb-4">
        <Skeleton className="h-8 w-16" />
        <Skeleton className="h-4 w-72" />
      </div>

      <div className="mt-4 grid grid-cols-1 items-start gap-8 lg:grid-cols-12 lg:gap-12">
        <div className="lg:col-span-7">
          <Skeleton className="aspect-[4/3] w-full sm:aspect-square lg:aspect-[5/4]" />
        </div>

        <div className="space-y-5 lg:col-span-5">
          <Skeleton className="h-3.5 w-48" />
          <Skeleton className="h-9 w-4/5" />
          <div className="flex items-center gap-3">
            <Skeleton className="h-5 w-32" />
            <Skeleton className="h-6 w-24" />
          </div>
          <Skeleton className="h-10 w-36" />

          <div className="space-y-2 pt-2">
            <Skeleton className="h-3.5 w-20" />
            <div className="flex gap-2">
              <Skeleton className="h-10 w-24" />
              <Skeleton className="h-10 w-24" />
            </div>
          </div>

          <div className="flex gap-2.5 pt-2">
            <Skeleton className="h-11 w-32" />
            <Skeleton className="h-11 flex-1" />
            <Skeleton className="h-11 w-11" />
          </div>

          <Skeleton className="h-40 w-full" />
        </div>
      </div>

      <div className="mt-16 border-t border-[#E6E3DB] pt-12">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-12">
          <div className="space-y-4 lg:col-span-4">
            <Skeleton className="h-3.5 w-28" />
            <Skeleton className="h-8 w-44" />
            <Skeleton className="h-32 w-full" />
          </div>
          <div className="space-y-6 lg:col-span-8">
            <Skeleton className="h-28 w-full" />
            <Skeleton className="h-28 w-full" />
          </div>
        </div>
      </div>
    </div>
  );
}
