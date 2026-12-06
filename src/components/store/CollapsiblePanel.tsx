'use client';

import * as React from 'react';
import { ChevronDown, SlidersHorizontal } from 'lucide-react';
import { cn } from '@/lib/cn';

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

  return (
    <aside
      aria-label={title}
      className={cn(
        'w-full shrink-0 rounded-lg border border-border bg-surface lg:w-64',
        className
      )}
    >
      <div className="flex items-center justify-between border-b border-border px-4 py-3 lg:py-3.5">
        <div className="flex items-center gap-2">
          <SlidersHorizontal
            className="h-4 w-4 text-secondary"
            aria-hidden="true"
          />
          <span className="text-sm font-semibold text-foreground">{title}</span>
        </div>
        <button
          type="button"
          onClick={() => setOpen((prev) => !prev)}
          aria-expanded={open}
          aria-controls={contentId}
          className="inline-flex items-center gap-1 rounded px-2 py-1 text-xs font-medium text-secondary transition-colors duration-150 hover:bg-muted hover:text-foreground lg:hidden"
        >
          <span>{open ? 'Hide' : 'Show'}</span>
          <ChevronDown
            className={cn(
              'h-4 w-4 transition-transform duration-200',
              open ? 'rotate-180' : undefined
            )}
            aria-hidden="true"
          />
        </button>
      </div>

      <div
        id={contentId}
        className={cn('p-4', open ? 'block' : 'hidden lg:block')}
      >
        {children}
      </div>
    </aside>
  );
}
