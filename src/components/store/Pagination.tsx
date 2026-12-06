import Link from 'next/link';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/cn';

export interface PaginationProps {
  page: number;
  totalPages: number;
  basePath: string;
  searchParams?: Record<string, string | undefined>;
  className?: string;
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
        'flex flex-wrap items-center justify-between gap-3 border-t border-border pt-6',
        className
      )}
    >
      <p className="text-xs text-secondary">
        Page <span className="font-medium text-foreground">{page}</span> of{' '}
        <span className="font-medium text-foreground">{totalPages}</span>
      </p>

      <div className="flex items-center gap-1.5">
        {hasPrev ? (
          <Link
            href={buildPageHref(basePath, page - 1, searchParams)}
            className="inline-flex h-9 items-center gap-1 rounded-md border border-border-strong bg-background px-3 text-xs font-medium text-foreground transition-colors duration-150 hover:bg-surface"
          >
            <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Previous</span>
          </Link>
        ) : (
          <span
            aria-disabled="true"
            className="inline-flex h-9 cursor-not-allowed items-center gap-1 rounded-md border border-border bg-muted px-3 text-xs font-medium text-secondary opacity-60"
          >
            <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Previous</span>
          </span>
        )}

        <div className="flex items-center gap-1">
          {pages.map((item, idx) => {
            if (item === 'ellipsis') {
              return (
                <span
                  key={`ellipsis-${idx}`}
                  className="px-2 text-xs text-secondary"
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
                className={cn(
                  'inline-flex h-9 min-w-9 items-center justify-center rounded-md border px-2.5 text-xs font-medium transition-colors duration-150',
                  isCurrent
                    ? 'border-accent bg-accent text-accent-foreground'
                    : 'border-border-strong bg-background text-foreground hover:bg-surface'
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
            className="inline-flex h-9 items-center gap-1 rounded-md border border-border-strong bg-background px-3 text-xs font-medium text-foreground transition-colors duration-150 hover:bg-surface"
          >
            <span>Next</span>
            <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        ) : (
          <span
            aria-disabled="true"
            className="inline-flex h-9 cursor-not-allowed items-center gap-1 rounded-md border border-border bg-muted px-3 text-xs font-medium text-secondary opacity-60"
          >
            <span>Next</span>
            <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
          </span>
        )}
      </div>
    </nav>
  );
}
