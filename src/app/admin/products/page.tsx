import { Suspense } from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { Boxes, Pencil, Plus, Star } from 'lucide-react';
import { AdminProductFilters } from '@/components/admin/AdminProductFilters';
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
    .filter((value): value is string => typeof value === 'string' && value.trim().length > 0)
    .map((value) => value.trim())
    .sort((a, b) => a.localeCompare(b));
}

function AdminProductsSkeleton() {
  return (
    <div className="space-y-4" aria-label="Loading products table">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#D5D9DF] pb-3">
        <Skeleton className="h-6 w-40" />
        <Skeleton className="h-9 w-32" />
      </div>
      <Skeleton className="h-16 w-full" />
      <div className="space-y-2 rounded-md border border-[#D5D9DF] bg-background p-4">
        <Skeleton className="h-8 w-full" />
        <Skeleton className="h-12 w-full" />
        <Skeleton className="h-12 w-full" />
        <Skeleton className="h-12 w-full" />
        <Skeleton className="h-12 w-full" />
      </div>
    </div>
  );
}

function renderStockIndicator(stock: number) {
  if (stock <= 0) {
    return (
      <Badge variant="danger" size="sm">
        0 (Out of stock)
      </Badge>
    );
  }
  if (stock <= 5) {
    return (
      <Badge variant="warning" size="sm" className="tabular-nums">
        {stock} (Low)
      </Badge>
    );
  }
  return <span className="font-medium text-foreground tabular-nums">{stock}</span>;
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

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#D5D9DF] pb-3">
        <div>
          <h1 className="text-lg font-semibold tracking-tight text-foreground">
            Products
          </h1>
          <p className="text-xs text-secondary">
            {result.total === 0
              ? 'No products found in catalog.'
              : `Showing ${startCount} to ${endCount} of ${result.total} ${result.total === 1 ? 'product' : 'products'} (active and inactive).`}
          </p>
        </div>

        <Link
          href="/admin/products/new"
          className="inline-flex h-9 items-center gap-1.5 rounded-md bg-accent px-3.5 text-xs font-medium text-accent-foreground transition-colors duration-150 hover:bg-accent-hover"
        >
          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Add Product</span>
        </Link>
      </div>

      <AdminProductFilters
        key={search}
        categories={categories}
        currentSearch={search}
        currentCategory={category}
      />

      {result.items.length === 0 ? (
        <EmptyState
          icon={<Boxes className="h-5 w-5" />}
          title={hasFilters ? 'No matching products found' : 'No products yet'}
          description={
            hasFilters
              ? 'No active or inactive products matched your current search or category filter.'
              : 'Add your first product to populate the storefront catalog.'
          }
          action={
            hasFilters ? (
              <Link
                href="/admin/products"
                className="inline-flex h-9 items-center rounded border border-[#D5D9DF] bg-background px-3 text-xs font-medium text-foreground transition-colors duration-150 hover:bg-surface"
              >
                Clear Filters
              </Link>
            ) : (
              <Link
                href="/admin/products/new"
                className="inline-flex h-9 items-center gap-1.5 rounded-md bg-accent px-3.5 text-xs font-medium text-accent-foreground transition-colors duration-150 hover:bg-accent-hover"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Add Product</span>
              </Link>
            )
          }
          className="rounded-md border-[#D5D9DF] bg-background py-10"
        />
      ) : (
        <div className="space-y-4">
          <div className="overflow-x-auto rounded-md border border-[#D5D9DF] bg-background">
            <table className="w-full border-collapse text-left text-[13px]">
              <thead className="border-b border-[#D5D9DF] bg-[#F8F9FA] text-[11px] font-semibold uppercase tracking-wider text-secondary">
                <tr>
                  <th scope="col" className="px-3.5 py-2.5">
                    Image
                  </th>
                  <th scope="col" className="px-3.5 py-2.5">
                    Name
                  </th>
                  <th scope="col" className="px-3.5 py-2.5">
                    Category
                  </th>
                  <th scope="col" className="px-3.5 py-2.5">
                    Brand
                  </th>
                  <th scope="col" className="px-3.5 py-2.5 text-right">
                    Price
                  </th>
                  <th scope="col" className="px-3.5 py-2.5 text-right">
                    Stock
                  </th>
                  <th scope="col" className="px-3.5 py-2.5">
                    Rating
                  </th>
                  <th scope="col" className="px-3.5 py-2.5">
                    Status
                  </th>
                  <th scope="col" className="px-3.5 py-2.5 text-right">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E7EB]">
                {result.items.map((product) => (
                  <tr
                    key={product.id}
                    className="transition-colors duration-150 hover:bg-[#F8F9FA]"
                  >
                    <td className="px-3.5 py-2.5">
                      <div className="w-11 shrink-0">
                        <ProductImage
                          images={product.images}
                          alt={product.name}
                          name={product.name}
                          sizes="44px"
                        />
                      </div>
                    </td>
                    <td className="px-3.5 py-2.5">
                      <Link
                        href={`/admin/products/${product.id}/edit`}
                        className="font-medium text-foreground hover:text-accent hover:underline"
                      >
                        {product.name}
                      </Link>
                      {product.variants.length > 0 ? (
                        <p className="text-[11px] text-secondary">
                          {product.variants.length}{' '}
                          {product.variants.length === 1
                            ? 'variant group'
                            : 'variant groups'}
                        </p>
                      ) : null}
                    </td>
                    <td className="px-3.5 py-2.5">
                      <p className="font-medium text-foreground">
                        {product.category}
                      </p>
                      <p className="text-[11px] text-secondary">
                        {product.subCategory}
                      </p>
                    </td>
                    <td className="whitespace-nowrap px-3.5 py-2.5 text-foreground">
                      {product.brand}
                    </td>
                    <td className="whitespace-nowrap px-3.5 py-2.5 text-right font-semibold text-foreground tabular-nums">
                      {formatCurrency(product.price)}
                    </td>
                    <td className="whitespace-nowrap px-3.5 py-2.5 text-right">
                      {renderStockIndicator(product.stock)}
                    </td>
                    <td className="whitespace-nowrap px-3.5 py-2.5 text-xs text-secondary">
                      {product.numReviews > 0 ? (
                        <span className="inline-flex items-center gap-1 text-foreground">
                          <Star
                            className="h-3.5 w-3.5 fill-current text-accent"
                            aria-hidden="true"
                          />
                          <span className="font-medium tabular-nums">
                            {product.rating.toFixed(1)}
                          </span>
                          <span className="text-secondary tabular-nums">
                            ({product.numReviews})
                          </span>
                        </span>
                      ) : (
                        <span>No reviews</span>
                      )}
                    </td>
                    <td className="whitespace-nowrap px-3.5 py-2.5">
                      {product.isActive ? (
                        <Badge variant="success" size="sm">
                          Active
                        </Badge>
                      ) : (
                        <Badge variant="neutral" size="sm">
                          Inactive
                        </Badge>
                      )}
                    </td>
                    <td className="whitespace-nowrap px-3.5 py-2.5 text-right">
                      <div className="inline-flex items-center justify-end gap-1.5">
                        <Link
                          href={`/admin/products/${product.id}/edit`}
                          className="inline-flex h-7 items-center gap-1 rounded border border-[#D5D9DF] bg-background px-2.5 text-xs font-medium text-foreground transition-colors duration-150 hover:bg-surface"
                        >
                          <Pencil className="h-3 w-3" aria-hidden="true" />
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
            page={result.page}
            totalPages={result.totalPages}
            basePath="/admin/products"
            searchParams={{
              ...(search ? { search } : {}),
              ...(category ? { category } : {}),
            }}
            className="border-[#D5D9DF] pt-4"
          />
        </div>
      )}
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
