'use client';

import * as React from 'react';
import { ProductImage } from '@/components/ui/ProductImage';
import { cn } from '@/lib/cn';

export interface ProductGalleryProps {
  images: string[];
  name: string;
}

export function ProductGallery({ images, name }: ProductGalleryProps) {
  const validImages = images.filter((item) => typeof item === 'string' && item.trim().length > 0);
  const [selectedIndex, setSelectedIndex] = React.useState(0);

  const safeIndex =
    selectedIndex >= 0 && selectedIndex < validImages.length ? selectedIndex : 0;
  const activeSrc = validImages[safeIndex] ?? null;

  return (
    <div className="space-y-3">
      <ProductImage
        src={activeSrc}
        images={validImages}
        alt={name}
        name={name}
        priority
        sizes="(max-width: 768px) 100vw, 520px"
        aspectClassName="aspect-square"
      />

      {validImages.length > 1 ? (
        <div className="grid grid-cols-4 gap-2 sm:grid-cols-5">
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
                  'overflow-hidden rounded-md border bg-background p-0.5 transition-colors duration-150',
                  isSelected
                    ? 'border-accent ring-2 ring-accent/20'
                    : 'border-border hover:border-border-strong'
                )}
              >
                <ProductImage
                  src={imageUrl}
                  alt={`${name} view ${index + 1}`}
                  name={name}
                  sizes="96px"
                  className="border-0"
                />
              </button>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}
