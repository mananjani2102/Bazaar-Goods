import { cn } from '@/lib/cn';

export interface OwnerPlaceholderProps {
  label: string;
  className?: string;
}

/**
 * Displays an unconfigured store-owner placeholder as an understated monospace tag.
 */
export function OwnerPlaceholder({ label, className }: OwnerPlaceholderProps) {
  return (
    <span
      className={cn(
        'inline-block rounded border border-[#E6E3DB] bg-[#F3F1EC] px-2 py-0.5 font-mono text-xs text-[#55534C]',
        className
      )}
    >
      {label}
    </span>
  );
}
