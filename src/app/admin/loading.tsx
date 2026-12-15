import { Skeleton } from '@/components/ui/Skeleton';

const REVENUE_CELL_BORDERS = [
  '',
  'border-t border-slate-200 sm:border-t-0 sm:border-l',
  'border-t border-slate-200 xl:border-t-0 xl:border-l',
  'border-t border-slate-200 sm:border-l xl:border-t-0',
];

export default function AdminLoading() {
  return (
    <div className="space-y-6" aria-label="Loading admin workspace">
      <div className="flex flex-col justify-between gap-3 border-b border-slate-200 pb-5 sm:flex-row sm:items-center">
        <div className="flex flex-wrap items-center gap-2.5">
          <Skeleton tone="admin" className="h-7 w-28" />
          <Skeleton tone="admin" className="h-6 w-56" />
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Skeleton tone="admin" className="h-8 w-32" />
          <Skeleton tone="admin" className="h-8 w-28" />
        </div>
      </div>

      <section className="space-y-2" aria-label="Loading revenue band">
        <div className="flex items-center justify-between gap-2">
          <Skeleton tone="admin" className="h-3.5 w-72 max-w-full" />
          <Skeleton tone="admin" className="h-3.5 w-24" />
        </div>
        <div className="grid grid-cols-1 rounded-lg border border-slate-200 bg-white sm:grid-cols-2 xl:grid-cols-4">
          {REVENUE_CELL_BORDERS.map((borderClass, index) => (
            <div key={index} className={`p-4 lg:p-5 ${borderClass}`}>
              <div className="flex items-baseline justify-between gap-2">
                <Skeleton tone="admin" className="h-3.5 w-20" />
                <Skeleton tone="admin" className="h-3 w-16" />
              </div>
              <Skeleton tone="admin" className="mt-2 h-7 w-28" />
            </div>
          ))}
        </div>
      </section>

      <section className="space-y-2.5" aria-label="Loading pipeline strip">
        <div className="flex items-center justify-between gap-2">
          <Skeleton tone="admin" className="h-3.5 w-44" />
          <Skeleton tone="admin" className="h-3.5 w-28" />
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-6">
          {Array.from({ length: 6 }, (_, index) => (
            <div
              key={index}
              className="rounded-lg border border-slate-200 bg-white p-3.5"
            >
              <div className="flex items-center justify-between gap-2">
                <Skeleton tone="admin" className="h-3.5 w-20" />
                <Skeleton tone="admin" className="h-3.5 w-3.5" />
              </div>
              <Skeleton tone="admin" className="mt-2.5 h-7 w-12" />
              <Skeleton tone="admin" className="mt-2 h-3 w-24" />
            </div>
          ))}
        </div>
        <div className="grid grid-cols-1 divide-y divide-slate-200 rounded-lg border border-slate-200 bg-white sm:grid-cols-2 sm:divide-x sm:divide-y-0">
          {Array.from({ length: 2 }, (_, index) => (
            <div
              key={index}
              className="flex items-center justify-between gap-4 px-4 py-2.5"
            >
              <div className="flex items-baseline gap-2.5">
                <Skeleton tone="admin" className="h-3.5 w-32" />
                <Skeleton tone="admin" className="h-5 w-10" />
              </div>
              <Skeleton tone="admin" className="h-3.5 w-24" />
            </div>
          ))}
        </div>
      </section>

      <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-12">
        <section
          aria-label="Loading recent orders table"
          className="overflow-hidden rounded-lg border border-slate-200 bg-white xl:col-span-8"
        >
          <div className="space-y-1.5 border-b border-slate-200 px-4 py-3">
            <div className="flex items-center justify-between gap-3">
              <Skeleton tone="admin" className="h-4 w-28" />
              <Skeleton tone="admin" className="h-3.5 w-16" />
            </div>
            <Skeleton tone="admin" className="h-3 w-24" />
          </div>
          <div className="overflow-x-auto">
            <div className="min-w-[520px]">
              <div className="grid grid-cols-6 gap-3 border-b border-slate-200 bg-slate-50 px-4 py-2.5">
                <Skeleton tone="admin" className="h-3 w-14" />
                <Skeleton tone="admin" className="h-3 w-20" />
                <Skeleton tone="admin" className="h-3 w-14" />
                <Skeleton tone="admin" className="ml-auto h-3 w-10" />
                <Skeleton tone="admin" className="ml-auto h-3 w-12" />
                <Skeleton tone="admin" className="h-3 w-14" />
              </div>
              <div className="divide-y divide-slate-200">
                {Array.from({ length: 5 }, (_, index) => (
                  <div
                    key={index}
                    className="grid grid-cols-6 items-center gap-3 px-4 py-3"
                  >
                    <Skeleton tone="admin" className="h-4 w-20" />
                    <div className="space-y-1">
                      <Skeleton tone="admin" className="h-3.5 w-24" />
                      <Skeleton tone="admin" className="h-3 w-28" />
                    </div>
                    <Skeleton tone="admin" className="h-3.5 w-24" />
                    <Skeleton tone="admin" className="ml-auto h-3.5 w-8" />
                    <Skeleton tone="admin" className="ml-auto h-4 w-16" />
                    <Skeleton tone="admin" className="h-5 w-16" />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section
          aria-label="Loading low stock table"
          className="overflow-hidden rounded-lg border border-slate-200 bg-white xl:col-span-4"
        >
          <div className="space-y-1.5 border-b border-slate-200 px-4 py-3">
            <div className="flex items-center justify-between gap-3">
              <Skeleton tone="admin" className="h-4 w-28" />
              <Skeleton tone="admin" className="h-3.5 w-24" />
            </div>
            <Skeleton tone="admin" className="h-3 w-40" />
          </div>
          <div className="overflow-x-auto">
            <div className="min-w-[300px]">
              <div className="grid grid-cols-3 gap-3 border-b border-slate-200 bg-slate-50 px-4 py-2.5">
                <Skeleton tone="admin" className="h-3 w-16" />
                <Skeleton tone="admin" className="ml-auto h-3 w-12" />
                <Skeleton tone="admin" className="ml-auto h-3 w-12" />
              </div>
              <div className="divide-y divide-slate-200">
                {Array.from({ length: 5 }, (_, index) => (
                  <div
                    key={index}
                    className="grid grid-cols-3 items-center gap-3 px-4 py-3"
                  >
                    <div className="space-y-1">
                      <Skeleton tone="admin" className="h-3.5 w-28" />
                      <Skeleton tone="admin" className="h-3 w-16" />
                    </div>
                    <Skeleton tone="admin" className="ml-auto h-5 w-14" />
                    <Skeleton tone="admin" className="ml-auto h-3.5 w-14" />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
