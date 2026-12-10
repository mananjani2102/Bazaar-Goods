'use client';

import * as React from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { ChevronDown, SlidersHorizontal } from 'lucide-react';
import { cn } from '@/lib/cn';

const ACTIVE_FILTER_KEYS = [
  'search',
  'category',
  'subCategory',
  'brand',
  'minPrice',
  'maxPrice',
] as const;

function useActiveFilterCount(): number {
  const searchParams = useSearchParams();
  let count = 0;

  for (const key of ACTIVE_FILTER_KEYS) {
    const val = searchParams.get(key);
    if (val && val.trim() !== '') {
      count += 1;
    }
  }

  return count;
}

function ActiveFilterCountBadge() {
  const count = useActiveFilterCount();

  if (count === 0) {
    return null;
  }

  return (
    <span
      aria-label={`${count} active ${count === 1 ? 'filter' : 'filters'}`}
      className="inline-flex h-5 min-w-5 items-center justify-center rounded bg-[#1B4332] px-1.5 text-[11px] font-semibold text-white tabular-nums"
    >
      {count}
    </span>
  );
}

function MobileResetAllAction({ onClose }: { onClose: () => void }) {
  const count = useActiveFilterCount();

  if (count === 0) {
    return null;
  }

  return (
    <Link
      href="/products"
      onClick={onClose}
      className="inline-flex h-11 items-center justify-center rounded-md border border-[#E6E3DB] bg-white px-4 text-sm font-medium text-[#151513] transition-colors duration-150 hover:border-[#CFCBC0] hover:bg-[#FAF9F6] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B4332]"
    >
      Reset all
    </Link>
  );
}

export interface CollapsiblePanelProps {
  title: string;
  defaultOpen?: boolean;
  children: React.ReactNode;
  className?: string;
}

export function CollapsiblePanel({
  title,
  defaultOpen = false,
  children,
  className,
}: CollapsiblePanelProps) {
  const [open, setOpen] = React.useState(defaultOpen);
  const contentId = React.useId();

  React.useEffect(() => {
    if (!open) return;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setOpen(false);
      }
    }

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  return (
    <>
      {open ? (
        <div
          aria-hidden="true"
          onClick={() => setOpen(false)}
          className="fixed inset-0 z-20 bg-[#151513]/20 lg:hidden"
        />
      ) : null}

      <aside
        aria-label={title}
        className={cn(
          'sidebar-scroll sticky top-16 z-30 w-full shrink-0 lg:sticky lg:top-20 lg:z-auto lg:-mx-1 lg:max-h-[calc(100dvh-6rem)] lg:w-60 lg:overflow-y-auto lg:px-1 xl:w-64',
          className
        )}
      >
        <div className="lg:hidden">
          <button
            type="button"
            onClick={() => setOpen((prev) => !prev)}
            aria-expanded={open}
            aria-controls={contentId}
            className={cn(
              'flex min-h-[44px] w-full items-center justify-between border border-[#E6E3DB] bg-white px-3.5 py-2.5 text-left shadow-[0_2px_8px_rgba(21,21,19,0.04)] transition-colors duration-150 hover:border-[#CFCBC0] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B4332]',
              open ? 'rounded-t-lg border-b-[#E6E3DB]' : 'rounded-lg'
            )}
          >
            <span className="flex items-center gap-2">
              <SlidersHorizontal
                className="h-4 w-4 text-[#151513]"
                aria-hidden="true"
              />
              <span className="text-sm font-semibold text-[#151513]">
                {title}
              </span>
              <React.Suspense fallback={null}>
                <ActiveFilterCountBadge />
              </React.Suspense>
            </span>

            <span className="inline-flex items-center gap-1.5 rounded bg-[#F3F1EC] px-2 py-1 text-xs font-medium text-[#151513]">
              <span>{open ? 'Hide' : 'Show'}</span>
              <ChevronDown
                className={cn(
                  'h-3.5 w-3.5 transition-transform duration-150',
                  open ? 'rotate-180' : undefined
                )}
                aria-hidden="true"
              />
            </span>
          </button>
        </div>

        <div
          id={contentId}
          className={cn(
            open
              ? 'absolute left-0 right-0 top-full z-30 max-h-[calc(100dvh-11rem)] overflow-y-auto rounded-b-lg border border-t-0 border-[#E6E3DB] bg-white p-4 shadow-[0_16px_40px_rgba(21,21,19,0.12)] lg:static lg:max-h-none lg:overflow-visible lg:rounded-none lg:border-0 lg:bg-transparent lg:p-0 lg:shadow-none'
              : 'hidden lg:block lg:p-0'
          )}
        >
          {children}

          <div className="sticky -bottom-4 -mx-4 mt-4 flex items-center gap-2 border-t border-[#E6E3DB] bg-white px-4 py-3 lg:hidden">
            <React.Suspense fallback={null}>
              <MobileResetAllAction onClose={() => setOpen(false)} />
            </React.Suspense>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="flex h-11 flex-1 items-center justify-center rounded-md bg-[#1B4332] px-4 text-sm font-medium text-white transition-colors duration-150 hover:bg-[#133124] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B4332]"
            >
              Done
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}
