import type { Metadata } from 'next';
import Link from 'next/link';
import {
  FLAT_SHIPPING_FEE,
  FREE_SHIPPING_THRESHOLD,
  RETURN_WINDOW_DAYS,
  formatCurrency,
} from '@/lib/config';

export const metadata: Metadata = {
  title: 'About',
  description:
    'Learn how Bazaar Goods handles catalog pricing, Cash on Delivery orders, and returns.',
};

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-4xl space-y-8 px-4 py-12 sm:px-6 lg:px-8">
      <div className="space-y-3 border-b border-border pb-6">
        <p className="text-xs font-semibold uppercase tracking-wider text-accent">
          About Bazaar Goods
        </p>
        <h1 className="text-3xl font-semibold tracking-tight text-foreground">
          Direct everyday catalog with Cash on Delivery.
        </h1>
        <p className="text-base leading-6 text-secondary">
          Bazaar Goods is an online storefront operated by [Business Name],
          offering consumer electronics, home and kitchen goods, apparel, and
          accessories with straightforward pricing in Indian Rupees.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
        <section className="rounded-lg border border-border bg-background p-6">
          <h2 className="text-base font-semibold text-foreground">
            Payment and Fulfillment
          </h2>
          <p className="mt-2 text-sm leading-6 text-secondary">
            Orders are placed with Cash on Delivery. No credit card, debit card,
            or online payment details are collected or stored on this site.
          </p>
        </section>

        <section className="rounded-lg border border-border bg-background p-6">
          <h2 className="text-base font-semibold text-foreground">
            Shipping and Returns
          </h2>
          <p className="mt-2 text-sm leading-6 text-secondary">
            Orders totaling {formatCurrency(FREE_SHIPPING_THRESHOLD)} or more
            qualify for free shipping. Smaller orders carry a flat{' '}
            {formatCurrency(FLAT_SHIPPING_FEE)} fee. Delivered items may be
            requested for return within {RETURN_WINDOW_DAYS} days of delivery.
          </p>
        </section>
      </div>

      <section className="rounded-lg border border-border bg-surface p-6">
        <h2 className="text-base font-semibold text-foreground">
          Store Operator Details
        </h2>
        <dl className="mt-4 grid grid-cols-1 gap-4 text-sm sm:grid-cols-2">
          <div>
            <dt className="text-xs font-medium uppercase tracking-wider text-secondary">
              Business Name
            </dt>
            <dd className="mt-1 font-medium text-foreground">[Business Name]</dd>
          </div>
          <div>
            <dt className="text-xs font-medium uppercase tracking-wider text-secondary">
              Contact Email
            </dt>
            <dd className="mt-1 font-medium text-foreground">[Contact Email]</dd>
          </div>
          <div className="sm:col-span-2">
            <dt className="text-xs font-medium uppercase tracking-wider text-secondary">
              Registered Address
            </dt>
            <dd className="mt-1 font-medium text-foreground">
              [Business Address]
            </dd>
          </div>
        </dl>
      </section>

      <div className="flex flex-wrap items-center gap-3 pt-2">
        <Link
          href="/products"
          className="inline-flex h-10 items-center rounded-md bg-accent px-4 text-sm font-medium text-accent-foreground transition-colors duration-150 hover:bg-accent-hover"
        >
          Browse Products
        </Link>
        <Link
          href="/contact"
          className="inline-flex h-10 items-center rounded-md border border-border-strong bg-background px-4 text-sm font-medium text-foreground transition-colors duration-150 hover:bg-surface"
        >
          Contact Support
        </Link>
      </div>
    </div>
  );
}
