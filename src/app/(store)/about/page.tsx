import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, Banknote, Building2, ShieldCheck, Truck } from 'lucide-react';
import { OwnerPlaceholder } from '@/components/store/OwnerPlaceholder';
import {
  FLAT_SHIPPING_FEE,
  FREE_SHIPPING_THRESHOLD,
  RETURN_WINDOW_DAYS,
  formatCurrency,
} from '@/lib/config';

export const ensureStatic = 'prefetch';

export const metadata: Metadata = {
  title: 'About',
  description:
    'Learn how Bazaar Goods handles catalog pricing, Cash on Delivery orders, and returns.',
};

const STORE_STANDARDS = [
  {
    title: 'Server-validated INR pricing and stock',
    description:
      'Every product unit price, shipping fee, active listing status, and stock count is verified on the server at checkout with atomic stock reservation.',
  },
  {
    title: 'Verified-buyer product reviews',
    description:
      'Product ratings and written reviews come strictly from signed-in customers with a delivered order containing that item.',
  },
  {
    title: 'Transparent account and browser data',
    description:
      'Accounts use bcrypt-hashed passwords or Google OAuth, HTTP-only session cookies, and browser localStorage for guest carts and wishlists.',
  },
];

export default function AboutPage() {
  const freeShippingLabel = formatCurrency(FREE_SHIPPING_THRESHOLD);
  const flatShippingLabel = formatCurrency(FLAT_SHIPPING_FEE);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-16">
      <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12 lg:gap-12">
        <aside className="lg:sticky lg:top-24 lg:col-span-4">
          <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#1B4332]">
            ABOUT BAZAAR GOODS
          </p>
          <h1 className="mt-2 text-3xl font-semibold leading-[1.15] tracking-[-0.025em] text-[#151513] sm:text-4xl">
            Direct everyday catalog with Cash on Delivery.
          </h1>
          <p className="mt-4 text-[15px] leading-[1.65] text-[#55534C]">
            Bazaar Goods is an online storefront operated by{' '}
            <OwnerPlaceholder label="[Business Name]" />, offering consumer
            electronics, home and kitchen goods, apparel, and accessories with
            straightforward pricing in Indian Rupees.
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <Link
              href="/products"
              className="group inline-flex h-11 items-center justify-center gap-2 rounded-md bg-[#1B4332] px-4 text-sm font-medium text-white transition-colors duration-150 hover:bg-[#133124] active:bg-[#0D241A] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B4332] sm:h-10"
            >
              <span>Browse Products</span>
              <ArrowRight
                className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-0.5 motion-reduce:transition-none motion-reduce:group-hover:translate-x-0"
                aria-hidden="true"
              />
            </Link>
            <Link
              href="/contact"
              className="inline-flex h-11 items-center justify-center rounded-md border border-[#E6E3DB] bg-white px-4 text-sm font-medium text-[#151513] transition-colors duration-150 hover:border-[#CFCBC0] hover:bg-[#F3F1EC] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B4332] sm:h-10"
            >
              Contact Support
            </Link>
          </div>
        </aside>

        <div className="space-y-8 lg:col-span-8">
          <div className="grid divide-y divide-[#E6E3DB] overflow-hidden rounded-lg border border-[#E6E3DB] bg-white sm:grid-cols-2 sm:divide-x sm:divide-y-0">
            <section className="flex flex-col justify-between p-6 sm:p-7">
              <div>
                <div className="flex items-center gap-3">
                  <span
                    className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-[#F3F1EC] text-[#1B4332]"
                    aria-hidden="true"
                  >
                    <Banknote className="h-[18px] w-[18px]" />
                  </span>
                  <h2 className="text-base font-semibold tracking-[-0.01em] text-[#151513]">
                    Payment &amp; Fulfillment
                  </h2>
                </div>
                <p className="mt-3 text-sm leading-6 text-[#55534C]">
                  Orders are placed strictly with Cash on Delivery. Payment is
                  collected in cash when your order arrives, and no credit card,
                  debit card, UPI, or bank account details are collected or
                  stored on this site.
                </p>
              </div>
              <p className="mt-5 border-t border-[#EFECE6] pt-3.5 text-xs font-medium text-[#151513]">
                COD only · Zero card data stored
              </p>
            </section>

            <section className="flex flex-col justify-between p-6 sm:p-7">
              <div>
                <div className="flex items-center gap-3">
                  <span
                    className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-[#F3F1EC] text-[#1B4332]"
                    aria-hidden="true"
                  >
                    <Truck className="h-[18px] w-[18px]" />
                  </span>
                  <h2 className="text-base font-semibold tracking-[-0.01em] text-[#151513]">
                    Shipping &amp; Returns
                  </h2>
                </div>
                <p className="mt-3 text-sm leading-6 text-[#55534C] tabular-nums">
                  Orders totaling {freeShippingLabel} or more qualify for free
                  shipping. Orders below {freeShippingLabel} carry a flat{' '}
                  {flatShippingLabel} shipping fee. Delivered items may be
                  requested for return within {RETURN_WINDOW_DAYS} days of
                  delivery.
                </p>
              </div>
              <p className="mt-5 border-t border-[#EFECE6] pt-3.5 text-xs font-medium text-[#151513] tabular-nums">
                Free {freeShippingLabel}+ · {flatShippingLabel} flat below ·{' '}
                {RETURN_WINDOW_DAYS}-day returns
              </p>
            </section>
          </div>

          <section
            aria-labelledby="operating-standards-heading"
            className="border-t border-[#E6E3DB] pt-7"
          >
            <div className="flex items-center gap-2.5">
              <ShieldCheck
                className="h-4 w-4 shrink-0 text-[#1B4332]"
                aria-hidden="true"
              />
              <h2
                id="operating-standards-heading"
                className="text-sm font-semibold uppercase tracking-[0.06em] text-[#55534C]"
              >
                Operating Standards
              </h2>
            </div>

            <div className="mt-4 divide-y divide-[#E6E3DB] border-y border-[#E6E3DB]">
              {STORE_STANDARDS.map((item, index) => (
                <div
                  key={item.title}
                  className="grid grid-cols-1 gap-1.5 py-4 sm:grid-cols-12 sm:gap-6"
                >
                  <div className="flex items-baseline gap-2.5 sm:col-span-5">
                    <span className="font-mono text-xs text-[#78756C] tabular-nums">
                      0{index + 1}
                    </span>
                    <h3 className="text-sm font-semibold text-[#151513]">
                      {item.title}
                    </h3>
                  </div>
                  <p className="text-sm leading-6 text-[#55534C] sm:col-span-7">
                    {item.description}
                  </p>
                </div>
              ))}
            </div>
          </section>

          <section
            aria-labelledby="operator-details-heading"
            className="overflow-hidden rounded-lg border border-[#E6E3DB] bg-white"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E6E3DB] bg-[#FAF9F6] px-6 py-4">
              <div className="flex items-center gap-2.5">
                <Building2
                  className="h-4 w-4 shrink-0 text-[#1B4332]"
                  aria-hidden="true"
                />
                <h2
                  id="operator-details-heading"
                  className="text-base font-semibold tracking-[-0.01em] text-[#151513]"
                >
                  Store Operator Details
                </h2>
              </div>
              <span className="text-xs text-[#55534C]">
                Public operator fields
              </span>
            </div>

            <dl className="divide-y divide-[#EFECE6]">
              <div className="grid grid-cols-1 gap-1.5 px-6 py-4 sm:grid-cols-3 sm:items-center sm:gap-4">
                <dt className="text-xs font-medium uppercase tracking-[0.06em] text-[#55534C]">
                  Business Name
                </dt>
                <dd className="sm:col-span-2">
                  <OwnerPlaceholder label="[Business Name]" />
                </dd>
              </div>

              <div className="grid grid-cols-1 gap-1.5 px-6 py-4 sm:grid-cols-3 sm:items-center sm:gap-4">
                <dt className="text-xs font-medium uppercase tracking-[0.06em] text-[#55534C]">
                  Contact Email
                </dt>
                <dd className="sm:col-span-2">
                  <OwnerPlaceholder label="[Contact Email]" />
                </dd>
              </div>

              <div className="grid grid-cols-1 gap-1.5 px-6 py-4 sm:grid-cols-3 sm:items-center sm:gap-4">
                <dt className="text-xs font-medium uppercase tracking-[0.06em] text-[#55534C]">
                  Registered Address
                </dt>
                <dd className="sm:col-span-2">
                  <OwnerPlaceholder label="[Business Address]" />
                </dd>
              </div>
            </dl>
          </section>

          <nav
            aria-label="Store policies and orders"
            className="flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-[#E6E3DB] pt-6 text-sm"
          >
            <Link
              href="/privacy"
              className="font-medium text-[#1B4332] underline-offset-4 transition-colors duration-150 hover:text-[#133124] hover:underline"
            >
              Privacy Policy
            </Link>
            <Link
              href="/terms"
              className="font-medium text-[#1B4332] underline-offset-4 transition-colors duration-150 hover:text-[#133124] hover:underline"
            >
              Terms of Service
            </Link>
            <Link
              href="/orders"
              className="font-medium text-[#1B4332] underline-offset-4 transition-colors duration-150 hover:text-[#133124] hover:underline"
            >
              My Orders
            </Link>
          </nav>
        </div>
      </div>
    </div>
  );
}
