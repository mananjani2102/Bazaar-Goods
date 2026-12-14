import { Skeleton } from '@/components/ui/Skeleton';

export default function ProductsLoading() {
  return (
    <div className="space-y-5" aria-label="Loading products">
      <div className="space-y-1.5 border-b border-[#E6E3DB] pb-4">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-baseline sm:justify-between">
          <Skeleton tone="store" className="h-8 w-36" />
          <Skeleton tone="store" className="h-4 w-48" />
        </div>
      </div>

      <div className="rounded-lg border border-[#E6E3DB] bg-white p-2">
        <div className="flex flex-col items-stretch gap-2 sm:flex-row sm:items-center">
          <div className="flex flex-1 items-center gap-2">
            <Skeleton tone="store" className="h-11 flex-1 sm:h-9" />
            <Skeleton tone="store" className="h-11 w-20 shrink-0 sm:h-9" />
          </div>
          <div
            aria-hidden="true"
            className="hidden h-6 w-px shrink-0 bg-[#E6E3DB] sm:block"
          />
          <Skeleton tone="store" className="h-11 w-full shrink-0 sm:h-9 sm:w-56" />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }, (_, index) => (
          <div
            key={index}
            className="flex h-full flex-col overflow-hidden rounded-lg border border-[#E6E3DB] bg-white"
          >
            <Skeleton
              tone="store"
              className="aspect-[4/3] w-full rounded-none border-b border-[#F0EDE6]"
            />
            <div className="flex flex-1 flex-col p-4">
              <Skeleton tone="store" className="h-3 w-24" />
              <div className="mt-1.5 min-h-[2.6rem] space-y-1.5">
                <Skeleton tone="store" className="h-4 w-full" />
                <Skeleton tone="store" className="h-4 w-3/4" />
              </div>
              <div className="mt-2 h-5">
                <Skeleton tone="store" className="h-3.5 w-20" />
              </div>
              <div className="mt-auto flex items-center justify-between gap-2 border-t border-[#F0EDE6] pt-3">
                <Skeleton tone="store" className="h-5 w-20" />
                <Skeleton tone="store" className="h-11 w-28 sm:h-8 sm:w-24" />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
