import * as React from 'react';
import { PackageOpen } from 'lucide-react';
import { cn } from '@/lib/cn';

export interface EmptyStateProps {
  icon?: React.ReactNode;
  title: string;
  description?: string;
  action?: React.ReactNode;
  className?: string;
}

export function EmptyState({
  icon,
  title,
  description,
  action,
  className,
}: EmptyStateProps) {
  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center rounded-lg border border-border bg-surface px-6 py-12 text-center',
        className
      )}
    >
      <div
        className="mb-3 flex h-12 w-12 items-center justify-center rounded-md border border-border bg-background text-secondary shadow-[var(--shadow-card)]"
        aria-hidden="true"
      >
        {icon ?? <PackageOpen className="h-5 w-5" />}
      </div>
      <h3 className="text-base font-semibold tracking-[-0.015em] text-foreground">
        {title}
      </h3>
      {description ? (
        <p className="mt-1.5 max-w-md text-sm leading-relaxed text-secondary">
          {description}
        </p>
      ) : null}
      {action ? <div className="mt-5">{action}</div> : null}
    </div>
  );
}
