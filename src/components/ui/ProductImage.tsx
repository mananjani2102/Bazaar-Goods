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
  reserveTopRight?: boolean;
  reserveTopLeft?: boolean;
  bordered?: boolean;
  hoverZoom?: boolean;
  imageClassName?: string;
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
  reserveTopRight = false,
  reserveTopLeft = false,
  bordered = true,
  hoverZoom = true,
  imageClassName,
}: ProductImageProps) {
  const resolvedSrc = resolveValidImageSrc(src, images);
  const [failedSrc, setFailedSrc] = React.useState<string | null>(null);

  const showPlaceholder = !resolvedSrc || failedSrc === resolvedSrc;
  const isExternalUrl =
    Boolean(resolvedSrc) &&
    (resolvedSrc!.startsWith('http://') || resolvedSrc!.startsWith('https://'));
  const trimmedBrand = brand?.trim() || '';
  const trimmedCategory = category?.trim() || '';
  const microLabel = trimmedBrand || trimmedCategory || 'Catalog';
  const secondaryLabel =
    trimmedBrand &&
    trimmedCategory &&
    trimmedBrand.toLowerCase() !== trimmedCategory.toLowerCase()
      ? trimmedCategory
      : '';

  return (
    <div
      className={cn(
        '@container relative w-full overflow-hidden bg-[#F3F1EC]',
        bordered ? 'rounded-md border border-border' : undefined,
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
          <div className="absolute inset-1.5 flex flex-col justify-between rounded border border-[#E2DFD6] p-2 @[150px]:inset-3 @[150px]:p-3.5 @[380px]:inset-5 @[380px]:p-6">
            <div
              className={cn(
                'hidden items-start justify-between gap-2 @[150px]:flex',
                reserveTopRight ? 'pr-9' : undefined,
                reserveTopLeft ? 'min-h-5' : undefined
              )}
            >
              {!reserveTopLeft ? (
                <span className="truncate text-[10px] font-semibold uppercase tracking-[0.08em] text-[#55534C] @[380px]:text-[11px]">
                  {microLabel}
                </span>
              ) : (
                <span aria-hidden="true" />
              )}
              {!reserveTopRight ? (
                <span
                  aria-hidden="true"
                  className="h-3.5 w-3.5 shrink-0 border-r border-t border-[#CFCBC0] @[380px]:h-4 @[380px]:w-4"
                />
              ) : null}
            </div>

            <div className="my-auto px-0.5 @[150px]:px-1 @[380px]:px-2">
              <p className="line-clamp-2 text-left text-[10px] font-medium leading-tight text-[#2E2D29] @[150px]:line-clamp-3 @[150px]:text-[13px] @[150px]:leading-snug @[380px]:text-lg @[380px]:font-semibold @[380px]:leading-[1.35] @[380px]:tracking-[-0.015em]">
                {name}
              </p>
            </div>

            <div className="hidden items-end justify-between gap-2 @[150px]:flex">
              {reserveTopLeft ? (
                <span className="truncate text-[10px] font-semibold uppercase tracking-[0.08em] text-[#55534C] @[380px]:text-[11px]">
                  {microLabel}
                </span>
              ) : secondaryLabel ? (
                <span className="truncate text-[10px] font-medium uppercase tracking-[0.08em] text-[#55534C] @[380px]:text-[11px]">
                  {secondaryLabel}
                </span>
              ) : (
                <span
                  aria-hidden="true"
                  className="h-3.5 w-3.5 border-b border-l border-[#CFCBC0] @[380px]:h-4 @[380px]:w-4"
                />
              )}
              <span
                aria-hidden="true"
                className="h-3.5 w-3.5 shrink-0 border-b border-r border-[#CFCBC0] @[380px]:h-4 @[380px]:w-4"
              />
            </div>
          </div>
        </div>
      ) : (
        <Image
          src={resolvedSrc}
          alt={alt || name}
          fill
          unoptimized={isExternalUrl}
          sizes={sizes}
          priority={priority}
          className={cn(
            'object-cover object-center',
            hoverZoom
              ? 'transition-transform duration-200 ease-[var(--ease-ui)] group-hover:scale-[1.03] motion-reduce:transition-none motion-reduce:group-hover:scale-100'
              : undefined,
            imageClassName
          )}
          onError={() => setFailedSrc(resolvedSrc)}
        />
      )}
    </div>
  );
}
