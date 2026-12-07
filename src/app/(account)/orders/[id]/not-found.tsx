import Link from 'next/link';
import { PackageX } from 'lucide-react';

export default function OrderNotFound() {
  return (
    <div className="rounded-lg border border-border bg-background px-6 py-16 text-center">
      <div
        className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-md border border-border bg-surface text-secondary"
        aria-hidden="true"
      >
        <PackageX className="h-6 w-6" />
      </div>
      <p className="text-xs font-semibold uppercase tracking-wider text-accent">
        404
      </p>
      <h1 className="mt-2 text-2xl font-semibold tracking-tight text-foreground">
        Order not found
      </h1>
      <p className="mx-auto mt-2 max-w-md text-sm text-secondary">
        This order could not be found or you do not have permission to view it.
      </p>
      <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
        <Link
          href="/orders"
          className="inline-flex h-10 items-center rounded-md bg-accent px-4 text-sm font-medium text-accent-foreground transition-colors duration-150 hover:bg-accent-hover"
        >
          Back to My Orders
        </Link>
        <Link
          href="/products"
          className="inline-flex h-10 items-center rounded-md border border-border-strong bg-background px-4 text-sm font-medium text-foreground transition-colors duration-150 hover:bg-surface"
        >
          Browse Products
        </Link>
      </div>
    </div>
  );
}
