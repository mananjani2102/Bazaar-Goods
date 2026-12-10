import Link from 'next/link';
import { FolderX } from 'lucide-react';

export default function CategoryNotFound() {
  return (
    <div className="mx-auto max-w-2xl px-4 py-16 text-center sm:px-6 lg:px-8">
      <div
        className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-md border border-[#E6E3DB] bg-[#F3F1EC] text-[#55534C]"
        aria-hidden="true"
      >
        <FolderX className="h-6 w-6" />
      </div>
      <p className="text-xs font-semibold uppercase tracking-[0.08em] text-[#1B4332]">
        404
      </p>
      <h1 className="mt-2 text-2xl font-semibold tracking-tight text-[#151513] sm:text-3xl">
        Category not found
      </h1>
      <p className="mt-2 text-sm text-[#55534C]">
        The requested category or subcategory does not exist or has no active
        products.
      </p>
      <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
        <Link
          href="/categories"
          className="inline-flex min-h-[44px] items-center rounded-md bg-[#1B4332] px-4 text-sm font-medium text-white transition-colors duration-150 hover:bg-[#133124] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B4332] sm:h-10 sm:min-h-0"
        >
          Browse Categories
        </Link>
        <Link
          href="/products"
          className="inline-flex min-h-[44px] items-center rounded-md border border-[#E6E3DB] bg-white px-4 text-sm font-medium text-[#151513] transition-colors duration-150 hover:border-[#CFCBC0] hover:bg-[#F3F1EC] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B4332] sm:h-10 sm:min-h-0"
        >
          Browse Products
        </Link>
      </div>
    </div>
  );
}
