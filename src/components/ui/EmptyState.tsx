import * as React from 'react';
import { PackageOpen } from 'lucide-react';
import { cn } from '@/lib/cn';

export interface EmptyStateProps {
  icon?: React.ReactNode;
  title: string;
  description?: string;
  action?: React.ReactNode;
  className?: string;
  iconClassName?: string;
  surface?: 'subtle' | 'white' | 'borderless';
  iconSurface?: 'default' | 'subtle';
}

export function EmptyState({
  icon,
  title,
  description,
  action,
  className,
  iconClassName,
  surface = 'subtle',
  iconSurface = 'default',
}: EmptyStateProps) {
  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center px-6 py-12 text-center',
        surface === 'borderless'
          ? 'bg-white'
          : surface === 'white'
            ? 'rounded-lg border border-[#E6E3DB] bg-white'
            : 'rounded-lg border border-border bg-surface',
        className
      )}
    >
      <div
        className={cn(
          'mb-3 flex h-12 w-12 items-center justify-center rounded-md border',
          iconSurface === 'subtle'
            ? 'border-[#E6E3DB] bg-[#F3F1EC] text-[#151513]'
            : 'border-border bg-background text-secondary shadow-[var(--shadow-card)]',
          iconClassName
        )}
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
