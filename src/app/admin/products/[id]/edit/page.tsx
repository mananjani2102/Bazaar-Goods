import { Suspense } from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, ExternalLink } from 'lucide-react';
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
    .filter((value): value is string => typeof value === 'string' && value.trim().length > 0)
    .map((value) => value.trim())
    .sort((a, b) => a.localeCompare(b));
}

function EditProductSkeleton() {
  return (
    <div className="space-y-4" aria-label="Loading edit product form">
      <Skeleton className="h-5 w-32" />
      <Skeleton className="h-10 w-64" />
      <Skeleton className="h-80 w-full" />
      <Skeleton className="h-36 w-full" />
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
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#D5D9DF] pb-3">
        <div className="space-y-1">
          <Link
            href="/admin/products"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-secondary transition-colors duration-150 hover:text-foreground"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Back to Products</span>
          </Link>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-lg font-semibold tracking-tight text-foreground">
              Edit Product
            </h1>
            <Badge
              variant={product.isActive ? 'success' : 'neutral'}
              size="sm"
            >
              {product.isActive ? 'Active' : 'Inactive'}
            </Badge>
          </div>
        </div>

        {product.isActive ? (
          <Link
            href={`/products/${product.id}`}
            className="inline-flex h-8 items-center gap-1.5 rounded border border-[#D5D9DF] bg-background px-2.5 text-xs font-medium text-foreground transition-colors duration-150 hover:bg-surface"
          >
            <span>View on Storefront</span>
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        ) : null}
      </div>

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
