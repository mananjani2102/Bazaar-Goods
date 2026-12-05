import * as React from 'react';
import { cn } from '@/lib/cn';
import { Label } from './Label';

export interface TextareaProps
  extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
  hint?: string;
  containerClassName?: string;
}

export const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  function Textarea(
    {
      id,
      label,
      error,
      hint,
      required,
      className,
      containerClassName,
      rows = 3,
      ...props
    },
    ref
  ) {
    const generatedId = React.useId();
    const textareaId = id ?? generatedId;
    const errorId = `${textareaId}-error`;
    const hintId = `${textareaId}-hint`;

    const describedBy =
      [hint ? hintId : null, error ? errorId : null]
        .filter(Boolean)
        .join(' ') || undefined;

    return (
      <div className={cn('w-full space-y-1.5', containerClassName)}>
        {label ? (
          <Label htmlFor={textareaId} required={required}>
            {label}
          </Label>
        ) : null}
        <textarea
          ref={ref}
          id={textareaId}
          rows={rows}
          required={required}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          className={cn(
            'block min-h-[88px] w-full rounded-md border bg-background px-3 py-2 text-sm text-foreground placeholder:text-subtle-text transition-colors duration-150 ease-[var(--ease-ui)] focus:outline-none focus:ring-2 disabled:cursor-not-allowed disabled:bg-surface disabled:text-secondary',
            error
              ? 'border-[#9B2226] focus:border-[#9B2226] focus:ring-[#9B2226]/20'
              : 'border-border-strong focus:border-accent focus:ring-accent/25',
            className
          )}
          {...props}
        />
        {hint && !error ? (
          <p id={hintId} className="text-xs text-secondary">
            {hint}
          </p>
        ) : null}
        {error ? (
          <p
            id={errorId}
            role="alert"
            className="text-xs font-medium text-[#9B2226]"
          >
            {error}
          </p>
        ) : null}
      </div>
    );
  }
);
