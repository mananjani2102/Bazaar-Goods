'use client';

import * as React from 'react';
import { Eye, EyeOff } from 'lucide-react';
import { Input, type InputProps } from '@/components/ui/Input';

export interface PasswordInputProps
  extends Omit<InputProps, 'type' | 'endAdornment'> {
  toggleTargetLabel?: string;
}

/**
 * Password field with an accessible visibility toggle that preserves field registration.
 */
export const PasswordInput = React.forwardRef<
  HTMLInputElement,
  PasswordInputProps
>(function PasswordInput(
  { toggleTargetLabel = 'password', disabled, ...props },
  ref
) {
  const [isVisible, setIsVisible] = React.useState(false);

  return (
    <Input
      ref={ref}
      type={isVisible ? 'text' : 'password'}
      disabled={disabled}
      endAdornment={
        <button
          type="button"
          onClick={() => setIsVisible((prev) => !prev)}
          disabled={disabled}
          aria-label={
            isVisible
              ? `Hide ${toggleTargetLabel}`
              : `Show ${toggleTargetLabel}`
          }
          aria-pressed={isVisible}
          className="inline-flex h-9 w-9 items-center justify-center rounded text-[#55534C] transition-colors duration-150 ease-[var(--ease-ui)] hover:bg-[#F3F1EC] hover:text-[#151513] focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-[#1B4332] disabled:cursor-not-allowed disabled:opacity-50 lg:h-8 lg:w-8"
        >
          {isVisible ? (
            <EyeOff className="h-4 w-4" aria-hidden="true" />
          ) : (
            <Eye className="h-4 w-4" aria-hidden="true" />
          )}
        </button>
      }
      {...props}
    />
  );
});
