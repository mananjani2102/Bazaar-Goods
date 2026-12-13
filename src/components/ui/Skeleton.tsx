import * as React from 'react';
import { cn } from '@/lib/cn';

export interface SkeletonProps extends React.HTMLAttributes<HTMLDivElement> {
  tone?: 'default' | 'store' | 'admin';
}

const toneClasses: Record<NonNullable<SkeletonProps['tone']>, string> = {
  default: 'bg-muted',
  store: 'bg-[#EAE7E0]',
  admin: 'bg-slate-200/70',
};

export function Skeleton({
  className,
  tone = 'default',
  ...props
}: SkeletonProps) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        'animate-pulse rounded-md motion-reduce:animate-none',
        toneClasses[tone],
        className
      )}
      {...props}
    />
  );
}
