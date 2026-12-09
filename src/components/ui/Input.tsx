import * as React from 'react';
import { cn } from '@/lib/cn';
import { Label } from './Label';

export interface InputProps
  extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  hint?: string;
  containerClassName?: string;
  endAdornment?: React.ReactNode;
  inputHeight?: 'md' | 'responsive';
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  function Input(
    {
      id,
      label,
      error,
      hint,
      required,
      className,
      containerClassName,
      endAdornment,
      inputHeight = 'md',
      ...props
    },
    ref
  ) {
    const generatedId = React.useId();
    const inputId = id ?? generatedId;
    const errorId = `${inputId}-error`;
    const hintId = `${inputId}-hint`;

    const describedBy =
      [hint ? hintId : null, error ? errorId : null]
        .filter(Boolean)
        .join(' ') || undefined;

    const heightClass = inputHeight === 'responsive' ? 'h-11 lg:h-10' : 'h-10';

    const inputElement = (
      <input
        ref={ref}
        id={inputId}
        required={required}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy}
        className={cn(
          'block w-full rounded-md border bg-background px-3 text-sm text-foreground placeholder:text-subtle-text transition-colors duration-150 ease-[var(--ease-ui)] focus:outline-none focus:ring-2 disabled:cursor-not-allowed disabled:bg-surface disabled:text-secondary',
          heightClass,
          endAdornment ? 'pr-11' : undefined,
          error
            ? 'border-[#9B2226] focus:border-[#9B2226] focus:ring-[#9B2226]/20'
            : 'border-border-strong focus:border-accent focus:ring-accent/25',
          className
        )}
        {...props}
      />
    );

    return (
      <div className={cn('w-full space-y-1.5', containerClassName)}>
        {label ? (
          <Label htmlFor={inputId} required={required}>
            {label}
          </Label>
        ) : null}
        {endAdornment ? (
          <div className="relative">
            {inputElement}
            <div className="absolute inset-y-0 right-1 flex items-center">
              {endAdornment}
            </div>
          </div>
        ) : (
          inputElement
        )}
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
