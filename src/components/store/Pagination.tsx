import Link from 'next/link';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/cn';

export interface PaginationProps {
  page: number;
  totalPages: number;
  basePath: string;
  searchParams?: Record<string, string | undefined>;
  className?: string;
  attached?: boolean;
}

function buildPageHref(
  basePath: string,
  targetPage: number,
  searchParams?: Record<string, string | undefined>
): string {
  const params = new URLSearchParams();

  if (searchParams) {
    for (const [key, value] of Object.entries(searchParams)) {
      if (key === 'page' || !value) continue;
      params.set(key, value);
    }
  }

  if (targetPage > 1) {
    params.set('page', String(targetPage));
  }

  const query = params.toString();
  return query ? `${basePath}?${query}` : basePath;
}

function getVisiblePages(current: number, total: number): Array<number | 'ellipsis'> {
  if (total <= 7) {
    return Array.from({ length: total }, (_, index) => index + 1);
  }

  const pages: Array<number | 'ellipsis'> = [1];
  const start = Math.max(2, current - 1);
  const end = Math.min(total - 1, current + 1);

  if (start > 2) {
    pages.push('ellipsis');
  }

  for (let p = start; p <= end; p += 1) {
    pages.push(p);
  }

  if (end < total - 1) {
    pages.push('ellipsis');
  }

  pages.push(total);
  return pages;
}

export function Pagination({
  page,
  totalPages,
  basePath,
  searchParams,
  className,
  attached = false,
}: PaginationProps) {
  if (totalPages <= 1) {
    return null;
  }

  const pages = getVisiblePages(page, totalPages);
  const hasPrev = page > 1;
  const hasNext = page < totalPages;

  return (
    <nav
      aria-label="Pagination"
      className={cn(
        attached
          ? 'flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 bg-slate-50/70 px-4 py-3'
          : 'mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-6',
        className
      )}
    >
      <p className="text-xs text-secondary tabular-nums">
        Page <span className="font-semibold text-foreground">{page}</span> of{' '}
        <span className="font-semibold text-foreground">{totalPages}</span>
      </p>

      <div className="flex flex-wrap items-center gap-1.5">
        {hasPrev ? (
          <Link
            href={buildPageHref(basePath, page - 1, searchParams)}
            aria-label="Previous page"
            className="inline-flex h-11 min-w-11 items-center justify-center gap-1 rounded-md border border-border bg-background px-2.5 text-xs font-medium text-foreground transition-colors duration-150 hover:border-border-strong hover:bg-surface sm:h-9 sm:min-w-0 sm:px-3"
          >
            <ChevronLeft className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span className="sr-only sm:not-sr-only">Previous</span>
          </Link>
        ) : (
          <span
            aria-disabled="true"
            className="inline-flex h-11 min-w-11 cursor-not-allowed items-center justify-center gap-1 rounded-md border border-border bg-surface px-2.5 text-xs font-medium text-secondary opacity-50 sm:h-9 sm:min-w-0 sm:px-3"
          >
            <ChevronLeft className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span className="sr-only sm:not-sr-only">Previous</span>
          </span>
        )}

        <div className="flex flex-wrap items-center gap-1">
          {pages.map((item, idx) => {
            if (item === 'ellipsis') {
              return (
                <span
                  key={`ellipsis-${idx}`}
                  className="px-1.5 text-xs text-secondary"
                  aria-hidden="true"
                >
                  ...
                </span>
              );
            }

            const isCurrent = item === page;
            return (
              <Link
                key={item}
                href={buildPageHref(basePath, item, searchParams)}
                aria-current={isCurrent ? 'page' : undefined}
                aria-label={`Page ${item}`}
                className={cn(
                  'inline-flex h-11 w-11 items-center justify-center rounded-md border text-xs font-medium tabular-nums transition-colors duration-150 sm:h-9 sm:w-9',
                  isCurrent
                    ? 'border-accent bg-accent font-semibold text-accent-foreground'
                    : 'border-border bg-background text-foreground hover:border-border-strong hover:bg-surface'
                )}
              >
                {item}
              </Link>
            );
          })}
        </div>

        {hasNext ? (
          <Link
            href={buildPageHref(basePath, page + 1, searchParams)}
            aria-label="Next page"
            className="inline-flex h-11 min-w-11 items-center justify-center gap-1 rounded-md border border-border bg-background px-2.5 text-xs font-medium text-foreground transition-colors duration-150 hover:border-border-strong hover:bg-surface sm:h-9 sm:min-w-0 sm:px-3"
          >
            <span className="sr-only sm:not-sr-only">Next</span>
            <ChevronRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          </Link>
        ) : (
          <span
            aria-disabled="true"
            className="inline-flex h-11 min-w-11 cursor-not-allowed items-center justify-center gap-1 rounded-md border border-border bg-surface px-2.5 text-xs font-medium text-secondary opacity-50 sm:h-9 sm:min-w-0 sm:px-3"
          >
            <span className="sr-only sm:not-sr-only">Next</span>
            <ChevronRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          </span>
        )}
      </div>
    </nav>
  );
}
