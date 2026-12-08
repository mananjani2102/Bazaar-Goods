import Link from 'next/link';
import { PackageX } from 'lucide-react';

export default function AdminProductNotFound() {
  return (
    <div className="rounded-md border border-[#D5D9DF] bg-background px-6 py-14 text-center">
      <div
        className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-md border border-[#D5D9DF] bg-[#F8F9FA] text-secondary"
        aria-hidden="true"
      >
        <PackageX className="h-5 w-5" />
      </div>
      <p className="text-[11px] font-semibold uppercase tracking-wider text-accent">
        404
      </p>
      <h1 className="mt-1.5 text-lg font-semibold tracking-tight text-foreground">
        Product not found
      </h1>
      <p className="mx-auto mt-1.5 max-w-md text-xs text-secondary">
        No product exists with that identifier. It may have been permanently
        deleted or the ID may be invalid.
      </p>
      <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
        <Link
          href="/admin/products"
          className="inline-flex h-8 items-center rounded bg-[#181B20] px-3 text-xs font-medium text-white transition-colors duration-150 hover:bg-[#2C313B]"
        >
          Back to Products
        </Link>
        <Link
          href="/admin"
          className="inline-flex h-8 items-center rounded border border-[#D5D9DF] bg-background px-3 text-xs font-medium text-foreground transition-colors duration-150 hover:bg-surface"
        >
          Admin Dashboard
        </Link>
      </div>
    </div>
  );
}
