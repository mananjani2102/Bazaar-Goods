import { Skeleton } from '@/components/ui/Skeleton';

export default function ProductsLoading() {
  return (
    <div className="space-y-5" aria-label="Loading products">
      <div className="flex flex-col gap-2 border-b border-[#E6E3DB] pb-4 sm:flex-row sm:items-baseline sm:justify-between">
        <Skeleton className="h-8 w-40" />
        <Skeleton className="h-4 w-48" />
      </div>

      <div className="rounded-lg border border-[#E6E3DB] bg-white p-2">
        <div className="flex flex-col gap-2 sm:flex-row">
          <Skeleton className="h-11 flex-1 sm:h-9" />
          <Skeleton className="h-11 w-full sm:h-9 sm:w-56" />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }, (_, index) => (
          <div
            key={index}
            className="space-y-3 overflow-hidden rounded-lg border border-[#E6E3DB] bg-white pb-4"
          >
            <Skeleton className="aspect-[4/3] w-full rounded-none" />
            <div className="space-y-2.5 px-4">
              <Skeleton className="h-3 w-24" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-2/3" />
              <div className="flex items-center justify-between pt-2">
                <Skeleton className="h-5 w-20" />
                <Skeleton className="h-8 w-24" />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
