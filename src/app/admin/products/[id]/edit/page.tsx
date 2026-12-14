import { Suspense } from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { updateProductAction } from '@/actions/product.actions';
import { ProductForm } from '@/components/admin/ProductForm';
import { AccessDenied } from '@/components/auth/AccessDenied';
import { Badge } from '@/components/ui/Badge';
import { Skeleton } from '@/components/ui/Skeleton';
import { requirePageAdmin } from '@/lib/auth-helpers';
import { isAppError } from '@/lib/errors';
import { connectToDatabase } from '@/lib/mongodb';
import { getProductById } from '@/lib/services/product.service';
import { Product } from '@/models/Product';
import type { SerializedProduct } from '@/types';

export const metadata: Metadata = {
  title: 'Edit Product',
  description: 'Update product details, pricing, stock, images, and variants.',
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

function EditProductSkeleton() {
  return (
    <div aria-label="Loading edit product form">
      <div className="space-y-2.5 border-b border-slate-200 pb-4">
        <Skeleton className="h-4 w-28" />
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <Skeleton className="h-7 w-48" />
          <Skeleton className="h-8 w-36" />
        </div>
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

async function EditProductContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const authResult = await requirePageAdmin(`/admin/products/${id}/edit`);
  if (!authResult.authorized) {
    return <AccessDenied userEmail={authResult.user.email} />;
  }

  let product: SerializedProduct;
  try {
    product = await getProductById(id, { includeInactive: true });
  } catch (error) {
    if (isAppError(error) && error.statusCode === 404) {
      notFound();
    }
    throw error;
  }

  const categories = await getExistingCategories();
  const boundUpdateAction = updateProductAction.bind(null, product.id);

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

        <div className="mt-2.5 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-xl font-semibold tracking-tight text-slate-900">
              Edit Product
            </h1>
            <Badge
              variant={product.isActive ? 'success' : 'neutral'}
              size="sm"
              className={
                product.isActive
                  ? undefined
                  : 'border-slate-200 bg-slate-100 text-slate-600'
              }
            >
              {product.isActive ? 'Active' : 'Inactive'}
            </Badge>
          </div>

          {product.isActive ? (
            <Link
              href={`/products/${product.id}`}
              className="inline-flex h-8 shrink-0 items-center gap-1.5 self-start rounded-md border border-slate-300 bg-white px-3 text-xs font-medium text-slate-700 transition-colors duration-150 hover:bg-slate-50 hover:text-slate-900 sm:self-auto"
            >
              <span>View on storefront</span>
              <ArrowRight
                className="h-3.5 w-3.5 text-slate-500"
                aria-hidden="true"
              />
            </Link>
          ) : null}
        </div>
      </header>

      <ProductForm
        mode="edit"
        initialProduct={product}
        action={boundUpdateAction}
        existingCategories={categories}
      />
    </div>
  );
}

export default function AdminEditProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense fallback={<EditProductSkeleton />}>
      <EditProductContent params={params} />
    </Suspense>
  );
}
