import { Suspense } from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { Boxes, Pencil, Plus, Star } from 'lucide-react';
import {
  AdminProductFeedbackBanner,
  AdminProductFilters,
} from '@/components/admin/AdminProductFilters';
import { DeleteProductButton } from '@/components/admin/DeleteProductButton';
import { AccessDenied } from '@/components/auth/AccessDenied';
import { Pagination } from '@/components/store/Pagination';
import { Badge } from '@/components/ui/Badge';
import { EmptyState } from '@/components/ui/EmptyState';
import { ProductImage } from '@/components/ui/ProductImage';
import { Skeleton } from '@/components/ui/Skeleton';
import { requirePageAdmin } from '@/lib/auth-helpers';
import { formatCurrency } from '@/lib/config';
import { connectToDatabase } from '@/lib/mongodb';
import { listProducts } from '@/lib/services/product.service';
import { Product } from '@/models/Product';

export const metadata: Metadata = {
  title: 'Manage Products',
  description:
    'Search, filter, create, edit, and deactivate or delete catalog products.',
  robots: { index: false, follow: false },
};

type RawSearchParams = Record<string, string | string[] | undefined>;

function readSingleParam(
  raw: RawSearchParams,
  key: string
): string | undefined {
  const value = raw[key];
  if (Array.isArray(value)) {
    return value[0]?.trim() || undefined;
  }
  return typeof value === 'string' && value.trim() !== ''
    ? value.trim()
    : undefined;
}

function parsePage(rawPage: string | undefined): number {
  if (!rawPage) return 1;
  const parsed = Number(rawPage);
  if (!Number.isInteger(parsed) || parsed < 1) {
    return 1;
  }
  return parsed;
}

async function getAllProductCategories(): Promise<string[]> {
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

function AdminProductsSkeleton() {
  return (
    <div aria-label="Loading products table">
      <div className="flex flex-col justify-between gap-3 pb-4 sm:flex-row sm:items-center">
        <div className="flex items-center gap-2.5">
          <Skeleton className="h-7 w-28" />
          <Skeleton className="h-5 w-24" />
        </div>
        <Skeleton className="h-9 w-32" />
      </div>

      <div className="overflow-hidden rounded-lg border border-slate-200 bg-white">
        <div className="border-b border-slate-200 bg-slate-50/70 px-4 py-3">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <Skeleton className="h-9 flex-1" />
            <Skeleton className="h-9 w-full sm:w-48" />
            <Skeleton className="h-9 w-28" />
          </div>
        </div>
        <div className="space-y-2 p-4">
          <Skeleton className="h-8 w-full" />
          <Skeleton className="h-12 w-full" />
          <Skeleton className="h-12 w-full" />
          <Skeleton className="h-12 w-full" />
          <Skeleton className="h-12 w-full" />
          <Skeleton className="h-12 w-full" />
        </div>
      </div>
    </div>
  );
}

function renderStockBadge(stock: number) {
  if (stock <= 0) {
    return (
      <Badge variant="danger" size="sm" className="tabular-nums">
        0 out of stock
      </Badge>
    );
  }
  if (stock <= 5) {
    return (
      <Badge variant="warning" size="sm" className="tabular-nums">
        {stock} low stock
      </Badge>
    );
  }
  return (
    <Badge
      variant="neutral"
      size="sm"
      className="border-slate-200 bg-slate-100 text-slate-700 tabular-nums"
    >
      {stock} in stock
    </Badge>
  );
}

async function AdminProductsContent({
  searchParams,
}: {
  searchParams: Promise<RawSearchParams>;
}) {
  const authResult = await requirePageAdmin('/admin/products');
  if (!authResult.authorized) {
    return <AccessDenied userEmail={authResult.user.email} />;
  }

  const rawParams = await searchParams;
  const search = readSingleParam(rawParams, 'search') ?? '';
  const category = readSingleParam(rawParams, 'category') ?? '';
  const page = parsePage(readSingleParam(rawParams, 'page'));

  const [result, categories] = await Promise.all([
    listProducts(
      {
        search: search || undefined,
        category: category || undefined,
        page,
        limit: 15,
      },
      { includeInactive: true }
    ),
    getAllProductCategories(),
  ]);

  const startCount =
    result.total === 0 ? 0 : (result.page - 1) * result.limit + 1;
  const endCount = Math.min(result.page * result.limit, result.total);
  const hasFilters = Boolean(search || category);
  const isOutOfRangePage =
    result.total > 0 && result.items.length === 0 && page > result.totalPages;

  return (
    <div>
      <header className="flex flex-col justify-between gap-3 pb-4 sm:flex-row sm:items-center">
        <div className="flex flex-wrap items-center gap-2.5">
          <h1 className="text-xl font-semibold tracking-tight text-slate-900">
            Products
          </h1>
          <span className="inline-flex items-center rounded-md border border-slate-200 bg-white px-2.5 py-0.5 text-xs font-medium text-slate-700 tabular-nums">
            {result.total} {result.total === 1 ? 'product' : 'products'}
          </span>
          <span className="text-xs text-slate-500 tabular-nums">
            {result.total === 0
              ? hasFilters
                ? 'No matching items'
                : 'Catalog empty'
              : result.items.length > 0
                ? `Showing ${startCount} to ${endCount}`
                : `Page ${result.page}`}
          </span>
        </div>

        <Link
          href="/admin/products/new"
          className="inline-flex h-9 shrink-0 items-center gap-1.5 self-start rounded-md bg-[#0F172A] px-3.5 text-xs font-medium text-white transition-colors duration-150 hover:bg-slate-800 sm:self-auto"
        >
          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Add Product</span>
        </Link>
      </header>

      <AdminProductFeedbackBanner />

      <section
        aria-label="Product catalog"
        className="overflow-hidden rounded-lg border border-slate-200 bg-white"
      >
        <AdminProductFilters
          categories={categories}
          currentSearch={search}
          currentCategory={category}
        />

        {result.items.length === 0 ? (
          <EmptyState
            surface="borderless"
            icon={<Boxes className="h-5 w-5" />}
            iconClassName="border-slate-200 bg-slate-50 text-slate-500 shadow-none"
            title={
              isOutOfRangePage
                ? 'Page out of range'
                : hasFilters
                  ? 'No matching products found'
                  : 'No products yet'
            }
            description={
              isOutOfRangePage
                ? `There are ${result.total} products across ${result.totalPages} ${result.totalPages === 1 ? 'page' : 'pages'}.`
                : hasFilters
                  ? 'No active or inactive products matched your current search or category filter.'
                  : 'Add your first product to populate the storefront catalog.'
            }
            action={
              isOutOfRangePage || hasFilters ? (
                <Link
                  href="/admin/products"
                  className="inline-flex h-9 items-center rounded-md border border-slate-300 bg-white px-3 text-xs font-medium text-slate-700 transition-colors duration-150 hover:bg-slate-50 hover:text-slate-900"
                >
                  {isOutOfRangePage ? 'Return to Page 1' : 'Reset Filters'}
                </Link>
              ) : (
                <Link
                  href="/admin/products/new"
                  className="inline-flex h-9 items-center gap-1.5 rounded-md bg-[#0F172A] px-3.5 text-xs font-medium text-white transition-colors duration-150 hover:bg-slate-800"
                >
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Add Product</span>
                </Link>
              )
            }
            className="py-12"
          />
        ) : (
          <div>
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-[13px]">
                <thead className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  <tr>
                    <th scope="col" className="px-4 py-2.5">
                      Product
                    </th>
                    <th scope="col" className="whitespace-nowrap px-4 py-2.5">
                      Category
                    </th>
                    <th
                      scope="col"
                      className="whitespace-nowrap px-4 py-2.5 text-right"
                    >
                      Price
                    </th>
                    <th
                      scope="col"
                      className="whitespace-nowrap px-4 py-2.5 text-right"
                    >
                      Stock
                    </th>
                    <th scope="col" className="whitespace-nowrap px-4 py-2.5">
                      Rating
                    </th>
                    <th scope="col" className="whitespace-nowrap px-4 py-2.5">
                      Status
                    </th>
                    <th
                      scope="col"
                      className="whitespace-nowrap px-4 py-2.5 text-right"
                    >
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {result.items.map((product) => (
                    <tr
                      key={product.id}
                      className="transition-colors duration-150 even:bg-slate-50/40 hover:bg-slate-50"
                    >
                      <td className="min-w-[230px] max-w-[340px] px-4 py-3">
                        <div className="flex items-center gap-3">
                          <div className="h-10 w-10 shrink-0">
                            <ProductImage
                              images={product.images}
                              alt={product.name}
                              name={product.name}
                              className="h-10 w-10 rounded-md border-slate-200"
                              sizes="40px"
                            />
                          </div>
                          <div className="min-w-0">
                            <Link
                              href={`/admin/products/${product.id}/edit`}
                              className="block truncate font-semibold text-slate-900 hover:underline"
                            >
                              {product.name}
                            </Link>
                            <p className="truncate text-xs text-slate-500">
                              {product.brand}
                              {product.variants.length > 0
                                ? ` · ${product.variants.length} ${product.variants.length === 1 ? 'variant' : 'variants'}`
                                : ''}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="whitespace-nowrap px-4 py-3 text-slate-700">
                        <span className="font-medium text-slate-800">
                          {product.category}
                        </span>
                        <span className="text-slate-400"> / </span>
                        <span className="text-slate-600">
                          {product.subCategory}
                        </span>
                      </td>

                      <td className="whitespace-nowrap px-4 py-3 text-right font-medium text-slate-900 tabular-nums">
                        {formatCurrency(product.price)}
                      </td>

                      <td className="whitespace-nowrap px-4 py-3 text-right">
                        {renderStockBadge(product.stock)}
                      </td>

                      <td className="whitespace-nowrap px-4 py-3 text-xs">
                        {product.numReviews > 0 ? (
                          <span className="inline-flex items-center gap-1 text-slate-900 tabular-nums">
                            <Star
                              className="h-3.5 w-3.5 fill-[#9A5B0C] text-[#9A5B0C]"
                              aria-hidden="true"
                            />
                            <span className="font-medium">
                              {product.rating.toFixed(1)}
                            </span>
                            <span className="text-slate-500">
                              ({product.numReviews})
                            </span>
                          </span>
                        ) : (
                          <span className="text-slate-500">No reviews</span>
                        )}
                      </td>

                      <td className="whitespace-nowrap px-4 py-3">
                        {product.isActive ? (
                          <Badge variant="success" size="sm">
                            Active
                          </Badge>
                        ) : (
                          <Badge
                            variant="neutral"
                            size="sm"
                            className="border-slate-200 bg-slate-100 text-slate-600"
                          >
                            Inactive
                          </Badge>
                        )}
                      </td>

                      <td className="whitespace-nowrap px-4 py-3 text-right">
                        <div className="inline-flex items-center justify-end gap-1.5">
                          <Link
                            href={`/admin/products/${product.id}/edit`}
                            className="inline-flex h-7 items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-700 transition-colors duration-150 hover:border-slate-300 hover:bg-slate-50 hover:text-slate-900"
                          >
                            <Pencil className="h-3 w-3 text-slate-500" aria-hidden="true" />
                            <span>Edit</span>
                          </Link>
                          <DeleteProductButton
                            productId={product.id}
                            productName={product.name}
                            isActive={product.isActive}
                          />
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <Pagination
              attached
              page={result.page}
              totalPages={result.totalPages}
              basePath="/admin/products"
              searchParams={{
                ...(search ? { search } : {}),
                ...(category ? { category } : {}),
              }}
            />
          </div>
        )}
      </section>
    </div>
  );
}

export default function AdminProductsPage({
  searchParams,
}: {
  searchParams: Promise<RawSearchParams>;
}) {
  return (
    <Suspense fallback={<AdminProductsSkeleton />}>
      <AdminProductsContent searchParams={searchParams} />
    </Suspense>
  );
}
