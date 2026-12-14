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
    .filter(
      (value): value is string =>
        typeof value === 'string' && value.trim().length > 0
    )
    .map((value) => value.trim())
    .sort((a, b) => a.localeCompare(b));
}

function NewProductSkeleton() {
  return (
    <div aria-label="Loading new product form">
      <div className="space-y-2.5 border-b border-slate-200 pb-4">
        <Skeleton className="h-4 w-28" />
        <Skeleton className="h-7 w-40" />
      </div>

      <div className="mt-5 grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-8">
          <Skeleton className="h-72 w-full rounded-lg" />
          <Skeleton className="h-44 w-full rounded-lg" />
          <Skeleton className="h-44 w-full rounded-lg" />
        </div>
        <div className="space-y-6 lg:col-span-4">
          <Skeleton className="h-52 w-full rounded-lg" />
          <Skeleton className="h-64 w-full rounded-lg" />
          <Skeleton className="h-28 w-full rounded-lg" />
        </div>
      </div>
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
    <div>
      <header className="border-b border-slate-200 pb-4">
        <Link
          href="/admin/products"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 transition-colors duration-150 hover:text-slate-900"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Back to Products</span>
        </Link>

        <h1 className="mt-2.5 text-xl font-semibold tracking-tight text-slate-900">
          Add Product
        </h1>
      </header>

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
