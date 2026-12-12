'use client';

import * as React from 'react';
import { ProductImage } from '@/components/ui/ProductImage';
import { cn } from '@/lib/cn';

export interface ProductGalleryProps {
  images: string[];
  name: string;
  brand?: string;
  category?: string;
}

export function ProductGallery({
  images,
  name,
  brand,
  category,
}: ProductGalleryProps) {
  const validImages = images.filter(
    (item) => typeof item === 'string' && item.trim().length > 0
  );
  const [selectedIndex, setSelectedIndex] = React.useState(0);

  const safeIndex =
    selectedIndex >= 0 && selectedIndex < validImages.length ? selectedIndex : 0;
  const activeSrc = validImages[safeIndex] ?? null;

  return (
    <div>
      <div className="relative aspect-[4/3] overflow-hidden rounded-lg border border-[#E6E3DB] bg-[#F3F1EC] sm:aspect-square lg:aspect-[5/4]">
        <ProductImage
          src={activeSrc}
          images={validImages}
          alt={name}
          name={name}
          brand={brand}
          category={category}
          priority
          bordered={false}
          hoverZoom={false}
          sizes="(max-width: 1024px) 100vw, 55vw"
          aspectClassName="h-full w-full"
        />
        {validImages.length > 1 ? (
          <span className="pointer-events-none absolute bottom-3 right-3 z-10 inline-flex items-center rounded border border-[#E6E3DB] bg-white/95 px-2 py-0.5 text-[11px] font-medium text-[#151513] shadow-[0_1px_2px_rgba(21,21,19,0.08)] tabular-nums">
            {safeIndex + 1} / {validImages.length}
          </span>
        ) : null}
      </div>

      {validImages.length > 1 ? (
        <div
          className="mt-3 flex flex-nowrap gap-2.5 overflow-x-auto pb-1 sm:flex-wrap sm:overflow-visible sm:pb-0"
          role="group"
          aria-label="Product image thumbnails"
        >
          {validImages.map((imageUrl, index) => {
            const isSelected = index === safeIndex;
            return (
              <button
                key={`${imageUrl}-${index}`}
                type="button"
                onClick={() => setSelectedIndex(index)}
                aria-label={`View image ${index + 1} of ${validImages.length}`}
                aria-pressed={isSelected}
                className={cn(
                  'h-16 w-16 shrink-0 overflow-hidden rounded-md bg-[#F3F1EC] transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B4332] sm:h-20 sm:w-20',
                  isSelected
                    ? 'border-2 border-[#1B4332]'
                    : 'border border-[#E6E3DB] opacity-80 hover:border-[#CFCBC0] hover:opacity-100'
                )}
              >
                <ProductImage
                  src={imageUrl}
                  alt={`${name} view ${index + 1}`}
                  name={name}
                  brand={brand}
                  category={category}
                  sizes="80px"
                  bordered={false}
                  hoverZoom={false}
                  aspectClassName="h-full w-full"
                />
              </button>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}
