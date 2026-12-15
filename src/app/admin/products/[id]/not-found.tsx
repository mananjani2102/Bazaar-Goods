import Link from 'next/link';
import { PackageX } from 'lucide-react';

export default function AdminProductNotFound() {
  return (
    <div className="px-4 py-8">
      <div className="mx-auto w-full max-w-md rounded-lg border border-slate-200 bg-white p-6 text-center shadow-[var(--shadow-card)] sm:p-8">
        <div
          className="mx-auto mb-4 flex h-11 w-11 items-center justify-center rounded-md border border-slate-200 bg-slate-50 text-slate-500"
          aria-hidden="true"
        >
          <PackageX className="h-5 w-5" />
        </div>
        <p className="font-mono text-xs uppercase tracking-widest text-slate-500">
          404
        </p>
        <h1 className="mt-2 text-lg font-semibold tracking-tight text-slate-900">
          Product not found
        </h1>
        <p className="mt-2 text-sm leading-6 text-slate-600">
          No product matches that identifier. It may have been permanently
          deleted or the ID may be invalid.
        </p>
        <div className="mt-6 flex flex-col gap-2.5 sm:flex-row sm:justify-center">
          <Link
            href="/admin/products"
            className="inline-flex h-10 items-center justify-center rounded-md bg-[#0F172A] px-4 text-xs font-medium text-white transition-colors duration-150 hover:bg-[#1E293B] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900 sm:h-9"
          >
            Back to Products
          </Link>
          <Link
            href="/admin"
            className="inline-flex h-10 items-center justify-center rounded-md border border-slate-300 bg-white px-4 text-xs font-medium text-slate-700 transition-colors duration-150 hover:bg-slate-50 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900 sm:h-9"
          >
            Back to Dashboard
          </Link>
        </div>
      </div>
    </div>
  );
}
