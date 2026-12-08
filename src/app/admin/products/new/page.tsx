import { Suspense } from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { createProductAction } from '@/actions/product.actions';
import { ProductForm } from '@/components/admin/ProductForm';
import { AccessDenied } from '@/components/auth/AccessDenied';
import { Skeleton } from '@/components/ui/Skeleton';
import { requirePageAdmin } from '@/lib/auth-helpers';
import { connectToDatabase } from '@/lib/mongodb';
import { Product } from '@/models/Product';

export const metadata: Metadata = {
  title: 'Add Product',
  description: 'Create a new product in the storefront catalog.',
  robots: { index: false, follow: false },
};

async function getExistingCategories(): Promise<string[]> {
  await connectToDatabase();
  const rawCategories = await Product.distinct('category');
  return rawCategories
    .filter((value): value is string => typeof value === 'string' && value.trim().length > 0)
    .map((value) => value.trim())
    .sort((a, b) => a.localeCompare(b));
}

function NewProductSkeleton() {
  return (
    <div className="space-y-4" aria-label="Loading new product form">
      <Skeleton className="h-5 w-32" />
      <Skeleton className="h-10 w-56" />
      <Skeleton className="h-80 w-full" />
      <Skeleton className="h-36 w-full" />
    </div>
  );
}

async function NewProductContent() {
  const authResult = await requirePageAdmin('/admin/products/new');
  if (!authResult.authorized) {
    return <AccessDenied userEmail={authResult.user.email} />;
  }

  const categories = await getExistingCategories();

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#D5D9DF] pb-3">
        <div className="space-y-1">
          <Link
            href="/admin/products"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-secondary transition-colors duration-150 hover:text-foreground"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Back to Products</span>
          </Link>
          <h1 className="text-lg font-semibold tracking-tight text-foreground">
            Add Product
          </h1>
        </div>
      </div>

      <ProductForm
        mode="create"
        action={createProductAction}
        existingCategories={categories}
      />
    </div>
  );
}

export default function AdminNewProductPage() {
  return (
    <Suspense fallback={<NewProductSkeleton />}>
      <NewProductContent />
    </Suspense>
  );
}
