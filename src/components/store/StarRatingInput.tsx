'use client';

import * as React from 'react';
import { Star } from 'lucide-react';
import { Label } from '@/components/ui/Label';
import { cn } from '@/lib/cn';

export interface StarRatingInputProps {
  value: number;
  onChange: (rating: number) => void;
  disabled?: boolean;
  error?: string;
  id?: string;
  label?: string;
  required?: boolean;
}

const RATING_OPTIONS = [1, 2, 3, 4, 5] as const;

export function StarRatingInput({
  value,
  onChange,
  disabled = false,
  error,
  id,
  label = 'Rating',
  required = true,
}: StarRatingInputProps) {
  const generatedId = React.useId();
  const groupId = id ?? generatedId;
  const labelId = `${groupId}-label`;
  const errorId = `${groupId}-error`;

  const [hoverRating, setHoverRating] = React.useState<number>(0);
  const buttonRefs = React.useRef<Array<HTMLButtonElement | null>>([]);

  const displayRating = hoverRating > 0 ? hoverRating : value;

  function selectAndFocus(star: number) {
    if (disabled) {
      return;
    }
    onChange(star);
    buttonRefs.current[star - 1]?.focus();
  }

  function handleKeyDown(
    event: React.KeyboardEvent<HTMLButtonElement>,
    star: number
  ) {
    if (disabled) {
      return;
    }

    if (event.key === 'ArrowRight' || event.key === 'ArrowUp') {
      event.preventDefault();
      const next = star >= 5 ? 1 : star + 1;
      selectAndFocus(next);
      return;
    }

    if (event.key === 'ArrowLeft' || event.key === 'ArrowDown') {
      event.preventDefault();
      const prev = star <= 1 ? 5 : star - 1;
      selectAndFocus(prev);
      return;
    }

    if (event.key === 'Home') {
      event.preventDefault();
      selectAndFocus(1);
      return;
    }

    if (event.key === 'End') {
      event.preventDefault();
      selectAndFocus(5);
    }
  }

  return (
    <div className="space-y-1.5">
      <Label id={labelId} required={required}>
        {label}
      </Label>

      <div className="flex flex-wrap items-center gap-3">
        <div
          id={groupId}
          role="radiogroup"
          aria-labelledby={labelId}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? errorId : undefined}
          className="inline-flex items-center gap-1"
          onMouseLeave={() => setHoverRating(0)}
        >
          {RATING_OPTIONS.map((star, index) => {
            const isFilled = star <= displayRating;
            const isChecked = value === star;
            const isTabStop = value > 0 ? isChecked : star === 1;

            return (
              <button
                key={star}
                ref={(element) => {
                  buttonRefs.current[index] = element;
                }}
                type="button"
                role="radio"
                aria-checked={isChecked}
                aria-label={`${star} out of 5`}
                tabIndex={isTabStop ? 0 : -1}
                disabled={disabled}
                onClick={() => {
                  if (!disabled) {
                    onChange(star);
                  }
                }}
                onMouseEnter={() => {
                  if (!disabled) {
                    setHoverRating(star);
                  }
                }}
                onKeyDown={(event) => handleKeyDown(event, star)}
                className={cn(
                  'inline-flex h-11 w-11 items-center justify-center rounded-md border transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B4332] disabled:cursor-not-allowed disabled:opacity-50 sm:h-9 sm:w-9',
                  isFilled
                    ? 'border-[#EED8A8] bg-[#FDF6E8] text-[#9A5B0C]'
                    : 'border-[#CFCBC0] bg-white text-[#CFCBC0] hover:border-[#151513] hover:text-[#55534C]'
                )}
              >
                <Star
                  className={cn('h-4 w-4', isFilled ? 'fill-current' : '')}
                  aria-hidden="true"
                />
              </button>
            );
          })}
        </div>

        <span className="text-xs font-medium text-[#55534C] tabular-nums">
          {value > 0 ? `${value} out of 5` : 'Select a rating'}
        </span>
      </div>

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
