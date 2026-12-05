import * as React from 'react';
import { Loader2 } from 'lucide-react';
import { cn } from '@/lib/cn';

export type ButtonVariant =
  | 'primary'
  | 'secondary'
  | 'outline'
  | 'ghost'
  | 'danger'
  | 'confirm';

export type ButtonSize = 'sm' | 'md' | 'lg';

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
}

const variantClasses: Record<ButtonVariant, string> = {
  primary:
    'border border-transparent bg-accent text-accent-foreground shadow-[var(--shadow-card)] hover:bg-accent-hover active:bg-accent-active',
  secondary:
    'border border-border bg-surface text-foreground hover:bg-muted active:bg-border',
  outline:
    'border border-border-strong bg-background text-foreground hover:bg-surface active:bg-muted',
  ghost:
    'border border-transparent bg-transparent text-secondary hover:bg-surface hover:text-foreground active:bg-muted',
  danger:
    'border border-transparent bg-[#9B2226] text-white shadow-[var(--shadow-card)] hover:bg-[#7F1B1E] active:bg-[#661417]',
  confirm:
    'border border-transparent bg-brand text-white shadow-[var(--shadow-card)] hover:bg-brand-hover active:bg-[#0D241A]',
};

const sizeClasses: Record<ButtonSize, string> = {
  sm: 'h-8 px-3 text-xs gap-1.5',
  md: 'h-10 px-4 text-sm gap-2',
  lg: 'h-11 px-5 text-[15px] gap-2',
};

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  function Button(
    {
      variant = 'primary',
      size = 'md',
      loading = false,
      disabled,
      type = 'button',
      className,
      children,
      ...props
    },
    ref
  ) {
    const isDisabled = Boolean(disabled || loading);

    return (
      <button
        ref={ref}
        type={type}
        disabled={isDisabled}
        aria-busy={loading || undefined}
        className={cn(
          'inline-flex items-center justify-center rounded-md font-medium whitespace-nowrap transition-all duration-150 ease-[var(--ease-ui)] active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-50 disabled:active:scale-100',
          variantClasses[variant],
          sizeClasses[size],
          className
        )}
        {...props}
      >
        {loading ? (
          <Loader2
            className="h-4 w-4 shrink-0 animate-spin"
            aria-hidden="true"
          />
        ) : null}
        {children}
      </button>
    );
  }
);
