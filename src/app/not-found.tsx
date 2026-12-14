import type { Metadata } from 'next';
import Link from 'next/link';
import { FileQuestion } from 'lucide-react';
import { Footer } from '@/components/store/Footer';
import { Navbar } from '@/components/store/Navbar';

export const metadata: Metadata = {
  title: 'Page Not Found',
  description: 'The requested page could not be found.',
};

export default function RootNotFound() {
  return (
    <div className="flex min-h-screen flex-col bg-canvas text-foreground">
      <Navbar />
      <main className="flex flex-1 items-center justify-center px-4 py-16 sm:px-6 lg:px-8">
        <div className="w-full max-w-md rounded-lg border border-[#E6E3DB] bg-white p-6 text-center shadow-[var(--shadow-card)] sm:p-8">
          <div
            className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-md border border-[#E6E3DB] bg-[#FAF9F6] text-[#55534C]"
            aria-hidden="true"
          >
            <FileQuestion className="h-6 w-6" />
          </div>
          <p className="font-mono text-xs uppercase tracking-widest text-[#1B4332]">
            404
          </p>
          <h1 className="mt-2 text-2xl font-semibold tracking-tight text-[#151513] sm:text-3xl">
            Page not found
          </h1>
          <p className="mt-2 text-sm leading-6 text-[#55534C]">
            The page you requested does not exist or may have moved.
          </p>
          <div className="mt-6 flex flex-col gap-2.5 sm:flex-row sm:justify-center">
            <Link
              href="/products"
              className="inline-flex h-11 items-center justify-center rounded-md bg-[#1B4332] px-5 text-sm font-medium text-white transition-colors duration-150 hover:bg-[#133124] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B4332] sm:h-10"
            >
              Browse Products
            </Link>
            <Link
              href="/"
              className="inline-flex h-11 items-center justify-center rounded-md border border-[#CFCBC0] bg-white px-5 text-sm font-medium text-[#151513] transition-colors duration-150 hover:bg-[#F3F1EC] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B4332] sm:h-10"
            >
              Go Home
            </Link>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
