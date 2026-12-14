import { Skeleton } from '@/components/ui/Skeleton';

export default function ProductDetailLoading() {
  return (
    <div
      className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8"
      aria-label="Loading product details"
    >
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2 border-b border-[#EFECE6] pb-4">
        <Skeleton tone="store" className="h-8 w-16" />
        <span
          aria-hidden="true"
          className="hidden h-4 w-px shrink-0 bg-[#E6E3DB] sm:block"
        />
        <Skeleton tone="store" className="h-4 w-64 max-w-full" />
      </div>

      <div className="mt-4 grid grid-cols-1 items-start gap-8 lg:grid-cols-12 lg:gap-12">
        <div className="lg:col-span-7">
          <Skeleton
            tone="store"
            className="aspect-[4/3] w-full rounded-lg border border-[#E6E3DB] sm:aspect-square lg:aspect-[5/4]"
          />
          <div className="mt-3 flex gap-2.5">
            <Skeleton tone="store" className="h-16 w-16 shrink-0 rounded-md sm:h-20 sm:w-20" />
            <Skeleton tone="store" className="h-16 w-16 shrink-0 rounded-md sm:h-20 sm:w-20" />
            <Skeleton tone="store" className="h-16 w-16 shrink-0 rounded-md sm:h-20 sm:w-20" />
          </div>
        </div>

        <div className="lg:col-span-5">
          <Skeleton tone="store" className="h-3.5 w-44" />
          <Skeleton tone="store" className="mt-2 h-8 w-4/5" />

          <div className="mt-3 flex items-center gap-3">
            <Skeleton tone="store" className="h-5 w-28" />
            <Skeleton tone="store" className="h-6 w-20" />
          </div>

          <div className="mt-5 space-y-2 border-b border-[#E6E3DB] pb-5">
            <Skeleton tone="store" className="h-9 w-36" />
            <Skeleton tone="store" className="h-3.5 w-48" />
          </div>

          <div className="mt-6 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <Skeleton tone="store" className="h-3.5 w-16" />
              <Skeleton tone="store" className="h-3.5 w-14" />
            </div>
            <div className="flex flex-wrap gap-2">
              <Skeleton tone="store" className="h-11 w-24 lg:h-[38px]" />
              <Skeleton tone="store" className="h-11 w-24 lg:h-[38px]" />
              <Skeleton tone="store" className="h-11 w-20 lg:h-[38px]" />
            </div>
          </div>

          <div className="mt-6 flex items-stretch gap-2.5">
            <Skeleton tone="store" className="h-11 w-32 shrink-0" />
            <Skeleton tone="store" className="h-11 min-w-0 flex-1" />
            <Skeleton tone="store" className="h-11 w-11 shrink-0" />
          </div>

          <Skeleton tone="store" className="mt-2 h-3.5 w-32" />

          <div className="mt-6 divide-y divide-[#EFECE6] rounded-lg border border-[#E6E3DB] bg-white">
            {Array.from({ length: 3 }, (_, index) => (
              <div key={index} className="flex items-start gap-3 px-4 py-3.5">
                <Skeleton tone="store" className="mt-0.5 h-4 w-4 shrink-0" />
                <div className="flex-1 space-y-1.5">
                  <Skeleton tone="store" className="h-3.5 w-28" />
                  <Skeleton tone="store" className="h-3 w-52 max-w-full" />
                </div>
              </div>
            ))}
          </div>

          <div className="mt-6 space-y-2 border-t border-[#E6E3DB] pt-6">
            <Skeleton tone="store" className="h-3.5 w-28" />
            <Skeleton tone="store" className="h-4 w-full" />
            <Skeleton tone="store" className="h-4 w-11/12" />
            <Skeleton tone="store" className="h-4 w-3/4" />
          </div>
        </div>
      </div>

      <div className="mt-16 border-t border-[#E6E3DB] pt-12">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-12">
          <div className="space-y-4 lg:col-span-4">
            <Skeleton tone="store" className="h-3.5 w-28" />
            <Skeleton tone="store" className="h-8 w-44" />
            <Skeleton tone="store" className="h-32 w-full rounded-lg" />
          </div>
          <div className="space-y-4 lg:col-span-8">
            <Skeleton tone="store" className="h-28 w-full rounded-lg" />
            <Skeleton tone="store" className="h-28 w-full rounded-lg" />
          </div>
        </div>
      </div>
    </div>
  );
}
