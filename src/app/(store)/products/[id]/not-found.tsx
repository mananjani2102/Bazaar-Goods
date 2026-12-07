import Link from 'next/link';
import { PackageX } from 'lucide-react';

export default function ProductNotFound() {
  return (
    <div className="mx-auto max-w-2xl px-4 py-16 text-center sm:px-6 lg:px-8">
      <div
        className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-md border border-border bg-surface text-secondary"
        aria-hidden="true"
      >
        <PackageX className="h-6 w-6" />
      </div>
      <p className="text-xs font-semibold uppercase tracking-wider text-accent">
        404
      </p>
      <h1 className="mt-2 text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
        Product not found
      </h1>
      <p className="mt-2 text-sm text-secondary">
        This product may have been removed, deactivated, or the link may be
        incorrect.
      </p>
      <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
        <Link
          href="/products"
          className="inline-flex h-10 items-center rounded-md bg-accent px-4 text-sm font-medium text-accent-foreground transition-colors duration-150 hover:bg-accent-hover"
        >
          Browse Products
        </Link>
        <Link
          href="/"
          className="inline-flex h-10 items-center rounded-md border border-border-strong bg-background px-4 text-sm font-medium text-foreground transition-colors duration-150 hover:bg-surface"
        >
          Return Home
        </Link>
      </div>
    </div>
  );
}
