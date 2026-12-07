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
    <div className="space-y-6" aria-label="Loading wishlist">
      <div className="space-y-2">
        <Skeleton className="h-8 w-40" />
        <Skeleton className="h-4 w-64" />
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <Skeleton className="h-72 w-full" />
        <Skeleton className="h-72 w-full" />
        <Skeleton className="h-72 w-full" />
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
