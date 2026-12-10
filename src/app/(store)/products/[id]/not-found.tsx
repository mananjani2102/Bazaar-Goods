import Link from 'next/link';
import { PackageX } from 'lucide-react';

export default function ProductNotFound() {
  return (
    <div className="mx-auto max-w-2xl px-4 py-16 text-center sm:px-6 lg:px-8">
      <div
        className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-md border border-[#E6E3DB] bg-white text-[#55534C]"
        aria-hidden="true"
      >
        <PackageX className="h-6 w-6" />
      </div>
      <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#1B4332]">
        404
      </p>
      <h1 className="mt-2 text-2xl font-semibold tracking-[-0.025em] text-[#151513] sm:text-3xl">
        Product not found
      </h1>
      <p className="mt-2 text-sm text-[#55534C]">
        This product may have been removed, deactivated, or the link may be
        incorrect.
      </p>
      <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
        <Link
          href="/products"
          className="inline-flex h-11 items-center rounded-md bg-[#1B4332] px-5 text-sm font-medium text-white transition-colors duration-150 hover:bg-[#133124] sm:h-10"
        >
          Browse Products
        </Link>
        <Link
          href="/"
          className="inline-flex h-11 items-center rounded-md border border-[#CFCBC0] bg-white px-5 text-sm font-medium text-[#151513] transition-colors duration-150 hover:bg-[#F3F1EC] sm:h-10"
        >
          Return Home
        </Link>
      </div>
    </div>
  );
}
