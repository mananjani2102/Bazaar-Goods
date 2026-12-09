'use client';

import { Loader2 } from 'lucide-react';

export interface GoogleSignInSectionProps {
  isPending: boolean;
  disabled: boolean;
  onClick: () => void;
}

/**
 * Shared Google OAuth action button and email fallback divider for auth forms.
 */
export function GoogleSignInSection({
  isPending,
  disabled,
  onClick,
}: GoogleSignInSectionProps) {
  return (
    <div className="space-y-4">
      <button
        type="button"
        onClick={onClick}
        disabled={disabled}
        aria-busy={isPending || undefined}
        className="flex h-11 w-full items-center justify-center gap-2.5 rounded-md border border-[#CFCBC0] bg-white px-4 text-sm font-medium text-[#151513] transition-colors duration-150 ease-[var(--ease-ui)] hover:border-[#151513] hover:bg-[#FAF9F6] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B4332] disabled:cursor-not-allowed disabled:opacity-50"
      >
        {isPending ? (
          <Loader2 className="h-4 w-4 shrink-0 animate-spin" aria-hidden="true" />
        ) : null}
        <span>
          {isPending ? 'Redirecting to Google...' : 'Continue with Google'}
        </span>
      </button>

      <div className="relative flex items-center py-0.5">
        <div className="grow border-t border-[#E6E3DB]" aria-hidden="true" />
        <span className="px-3 text-xs font-medium text-[#55534C]">
          or continue with email
        </span>
        <div className="grow border-t border-[#E6E3DB]" aria-hidden="true" />
      </div>
    </div>
  );
}
