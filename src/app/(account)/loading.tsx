import { Skeleton } from '@/components/ui/Skeleton';

export default function AccountLoading() {
  return (
    <div aria-label="Loading account page">
      <div className="flex flex-col justify-between gap-3 border-b border-[#E6E3DB] pb-5 sm:flex-row sm:items-end">
        <div className="space-y-2">
          <Skeleton tone="store" className="h-3.5 w-28" />
          <Skeleton tone="store" className="h-8 w-40 sm:h-9" />
          <Skeleton tone="store" className="h-4 w-64 max-w-full" />
        </div>
        <Skeleton tone="store" className="h-4 w-36" />
      </div>

      <div className="mt-6 space-y-4">
        {Array.from({ length: 3 }, (_, index) => (
          <div
            key={index}
            className="overflow-hidden rounded-lg border border-[#E6E3DB] bg-white"
          >
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#EFECE6] bg-[#FAF9F6] px-5 py-3">
              <div className="flex flex-wrap items-center gap-4">
                <Skeleton tone="store" className="h-4 w-32" />
                <Skeleton tone="store" className="hidden h-3.5 w-36 sm:block" />
              </div>
              <div className="flex items-center gap-3">
                <Skeleton tone="store" className="h-5 w-20" />
                <Skeleton tone="store" className="h-4 w-16" />
              </div>
            </div>
            <div className="flex flex-col justify-between gap-4 px-5 py-4 sm:flex-row sm:items-center">
              <div className="flex items-center gap-4">
                <Skeleton tone="store" className="h-14 w-14 shrink-0 rounded-md" />
                <div className="space-y-2">
                  <Skeleton tone="store" className="h-4 w-52 max-w-full" />
                  <Skeleton tone="store" className="h-3.5 w-36" />
                </div>
              </div>
              <Skeleton tone="store" className="h-10 w-full sm:h-9 sm:w-28" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
