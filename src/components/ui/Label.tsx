import * as React from 'react';
import { cn } from '@/lib/cn';

export interface LabelProps
  extends React.LabelHTMLAttributes<HTMLLabelElement> {
  required?: boolean;
}

export function Label({
  className,
  required,
  children,
  ...props
}: LabelProps) {
  return (
    <label
      className={cn(
        'block text-[13px] font-medium leading-5 text-foreground',
        className
      )}
      {...props}
    >
      {children}
      {required ? (
        <span className="ml-1 text-[#9B2226]" aria-hidden="true">
          *
        </span>
      ) : null}
    </label>
  );
}
