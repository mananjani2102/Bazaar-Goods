'use client';

import * as React from 'react';
import Image from 'next/image';
import { cn } from '@/lib/cn';

export interface ProductImageProps {
  src?: string | null;
  images?: string[];
  alt: string;
  name: string;
  brand?: string;
  category?: string;
  className?: string;
  aspectClassName?: string;
  sizes?: string;
  priority?: boolean;
}

function resolveValidImageSrc(
  src?: string | null,
  images?: string[]
): string | null {
  const candidates = [src, ...(images ?? [])];
  for (const item of candidates) {
    if (typeof item !== 'string') continue;
    const trimmed = item.trim();
    if (
      trimmed.startsWith('/') ||
      trimmed.startsWith('http://') ||
      trimmed.startsWith('https://')
    ) {
      return trimmed;
    }
  }
  return null;
}

export function ProductImage({
  src,
  images,
  alt,
  name,
  brand,
  category,
  className,
  aspectClassName = 'aspect-square',
  sizes = '(max-width: 768px) 100vw, 320px',
  priority = false,
}: ProductImageProps) {
  const resolvedSrc = resolveValidImageSrc(src, images);
  const [failedSrc, setFailedSrc] = React.useState<string | null>(null);

  const showPlaceholder = !resolvedSrc || failedSrc === resolvedSrc;
  const microLabel = brand?.trim() || category?.trim() || 'Catalog';

  return (
    <div
      className={cn(
        '@container relative w-full overflow-hidden rounded-md border border-border bg-[#F3F1EC]',
        aspectClassName,
        className
      )}
    >
      {showPlaceholder ? (
        <div
          role="img"
          aria-label={alt || name}
          className="relative flex h-full w-full items-center justify-center bg-[#F3F1EC]"
        >
          <div className="absolute inset-1.5 flex flex-col justify-between rounded border border-[#E2DFD6] p-2 @[150px]:inset-3 @[150px]:p-3.5">
            <div className="hidden items-start justify-between gap-2 @[150px]:flex">
              <span className="truncate text-[10px] font-semibold uppercase tracking-[0.08em] text-[#78756C]">
                {microLabel}
              </span>
              <span
                aria-hidden="true"
                className="h-4 w-4 shrink-0 border-r border-t border-[#CFCBC0]"
              />
            </div>

            <div className="my-auto">
              <p className="line-clamp-2 text-left text-[10px] font-medium leading-tight text-[#2E2D29] @[150px]:line-clamp-3 @[150px]:text-[13px] @[150px]:leading-snug">
                {name}
              </p>
            </div>

            <div
              aria-hidden="true"
              className="hidden h-4 w-4 self-start border-b border-l border-[#CFCBC0] @[150px]:block"
            />
          </div>
        </div>
      ) : (
        <Image
          src={resolvedSrc}
          alt={alt || name}
          fill
          unoptimized
          sizes={sizes}
          priority={priority}
          className="object-cover transition-transform duration-200 ease-[var(--ease-ui)] group-hover:scale-[1.03]"
          onError={() => setFailedSrc(resolvedSrc)}
        />
      )}
    </div>
  );
}
