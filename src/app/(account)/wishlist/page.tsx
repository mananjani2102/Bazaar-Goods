import { Suspense } from 'react';
import type { Metadata } from 'next';
import { WishlistPageClient } from '@/components/store/WishlistPageClient';
import { Skeleton } from '@/components/ui/Skeleton';
import { requirePageUser } from '@/lib/auth-helpers';

export const metadata: Metadata = {
  title: 'Wishlist',
  description: 'View and manage products saved in your Bazaar Goods wishlist.',
  robots: { index: false, follow: false },
};

async function ProtectedWishlistContent() {
  await requirePageUser('/wishlist');
  return <WishlistPageClient />;
}

function WishlistPageFallback() {
  return (
    <div aria-label="Loading wishlist">
      <div className="flex flex-col justify-between gap-3 border-b border-[#E6E3DB] pb-6 sm:flex-row sm:items-end">
        <div className="space-y-2">
          <Skeleton className="h-3.5 w-24" />
          <div className="flex items-baseline gap-2.5">
            <Skeleton className="h-8 w-32 sm:h-9" />
            <Skeleton className="h-4 w-16" />
          </div>
        </div>
        <div className="flex items-center gap-3">
          <Skeleton className="h-9 w-28" />
          <Skeleton className="h-9 w-36" />
        </div>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
        {Array.from({ length: 3 }, (_, index) => (
          <div
            key={index}
            className="flex h-full flex-col overflow-hidden rounded-lg border border-[#E6E3DB] bg-white"
          >
            <Skeleton className="aspect-[4/3] w-full rounded-none" />
            <div className="flex flex-1 flex-col p-4">
              <Skeleton className="h-3 w-28" />
              <div className="mt-2 space-y-1.5">
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-3/4" />
              </div>
              <Skeleton className="mt-3 h-5 w-20" />
            </div>
            <div className="mt-auto border-t border-[#EFECE6] p-4 pt-3">
              <Skeleton className="h-11 w-full sm:h-9" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function WishlistPage() {
  return (
    <Suspense fallback={<WishlistPageFallback />}>
      <ProtectedWishlistContent />
    </Suspense>
  );
}
