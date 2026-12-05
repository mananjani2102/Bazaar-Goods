import * as React from 'react';
import { ChevronDown } from 'lucide-react';
import { cn } from '@/lib/cn';
import { Label } from './Label';

export interface SelectOption {
  value: string;
  label: string;
  disabled?: boolean;
}

export interface SelectProps
  extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  error?: string;
  hint?: string;
  options?: SelectOption[];
  placeholder?: string;
  containerClassName?: string;
}

export const Select = React.forwardRef<HTMLSelectElement, SelectProps>(
  function Select(
    {
      id,
      label,
      error,
      hint,
      options,
      placeholder,
      required,
      className,
      containerClassName,
      children,
      ...props
    },
    ref
  ) {
    const generatedId = React.useId();
    const selectId = id ?? generatedId;
    const errorId = `${selectId}-error`;
    const hintId = `${selectId}-hint`;

    const describedBy =
      [hint ? hintId : null, error ? errorId : null]
        .filter(Boolean)
        .join(' ') || undefined;

    return (
      <div className={cn('w-full space-y-1.5', containerClassName)}>
        {label ? (
          <Label htmlFor={selectId} required={required}>
            {label}
          </Label>
        ) : null}
        <div className="relative">
          <select
            ref={ref}
            id={selectId}
            required={required}
            aria-invalid={error ? true : undefined}
            aria-describedby={describedBy}
            className={cn(
              'block h-10 w-full appearance-none rounded-md border bg-background py-2 pl-3 pr-9 text-sm text-foreground transition-colors duration-150 ease-[var(--ease-ui)] focus:outline-none focus:ring-2 disabled:cursor-not-allowed disabled:bg-surface disabled:text-secondary',
              error
                ? 'border-[#9B2226] focus:border-[#9B2226] focus:ring-[#9B2226]/20'
                : 'border-border-strong focus:border-accent focus:ring-accent/25',
              className
            )}
            {...props}
          >
            {placeholder ? (
              <option value="" disabled>
                {placeholder}
              </option>
            ) : null}
            {options
              ? options.map((opt) => (
                  <option
                    key={opt.value}
                    value={opt.value}
                    disabled={opt.disabled}
                  >
                    {opt.label}
                  </option>
                ))
              : children}
          </select>
          <ChevronDown
            className="pointer-events-none absolute right-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-secondary"
            aria-hidden="true"
          />
        </div>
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
