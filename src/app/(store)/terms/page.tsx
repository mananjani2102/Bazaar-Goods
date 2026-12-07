import type { Metadata } from 'next';
import Link from 'next/link';
import { AlertTriangle } from 'lucide-react';
import {
  FLAT_SHIPPING_FEE,
  FREE_SHIPPING_THRESHOLD,
  RETURN_WINDOW_DAYS,
  formatCurrency,
} from '@/lib/config';

export const ensureStatic = 'prefetch';

export const metadata: Metadata = {
  title: 'Terms of Service',
  description:
    'Terms of Service covering customer accounts, Cash on Delivery ordering, shipping fees, cancellations, returns, and product reviews.',
};

export default function TermsOfServicePage() {
  return (
    <div className="mx-auto max-w-4xl space-y-8 px-4 py-12 sm:px-6 lg:px-8">
      <div className="space-y-3 border-b border-border pb-6">
        <p className="text-xs font-semibold uppercase tracking-wider text-accent">
          Legal
        </p>
        <h1 className="text-3xl font-semibold tracking-tight text-foreground">
          Terms of Service
        </h1>
        <p className="text-sm text-secondary">
          Effective Date: <span className="font-medium text-foreground">[Effective Date]</span>
        </p>
      </div>

      <div
        role="note"
        className="flex items-start gap-3 rounded-lg border border-[#FDE68A] bg-[#FFFBEB] p-4 text-sm text-[#92400E]"
      >
        <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
        <div className="space-y-1">
          <p className="font-semibold">Legal Review Required Before Commercial Use</p>
          <p className="leading-6">
            These Terms of Service reflect the actual ordering, payment, cancellation, and return
            rules implemented in this application. Replace all bracketed placeholders with your
            business details and obtain legal review before commercial deployment.
          </p>
        </div>
      </div>

      <div className="space-y-6 text-sm leading-6 text-secondary">
        <section className="space-y-2 rounded-lg border border-border bg-background p-6">
          <h2 className="text-base font-semibold text-foreground">
            1. Store Operator and Acceptance
          </h2>
          <p>
            By creating an account or placing an order on this website, you agree to these Terms
            of Service with{' '}
            <span className="font-medium text-foreground">[Business Name]</span>, operating from{' '}
            <span className="font-medium text-foreground">[Business Address]</span>.
          </p>
        </section>

        <section className="space-y-2 rounded-lg border border-border bg-background p-6">
          <h2 className="text-base font-semibold text-foreground">
            2. Customer Accounts
          </h2>
          <p>
            You may register using your name, email address, and password, or sign in with an
            authorized Google account. You are responsible for maintaining the confidentiality of
            your login credentials and ensuring that the shipping name, phone number, and delivery
            address you provide at checkout are accurate.
          </p>
        </section>

        <section className="space-y-2 rounded-lg border border-border bg-background p-6">
          <h2 className="text-base font-semibold text-foreground">
            3. Pricing, Inventory, and Server Validation
          </h2>
          <p>
            All product prices are listed in Indian Rupees (INR). Product availability, active
            catalog status, unit prices, shipping fees, and order totals are verified on the
            server when an order is placed. Stock is reserved atomically at checkout; if an item
            becomes unavailable or out of stock, the order will not be created.
          </p>
        </section>

        <section className="space-y-2 rounded-lg border border-border bg-background p-6">
          <h2 className="text-base font-semibold text-foreground">
            4. Cash on Delivery Payment and Shipping Fees
          </h2>
          <ul className="list-disc space-y-1.5 pl-5">
            <li>
              <span className="font-medium text-foreground">Payment method:</span> Orders are
              accepted strictly via <span className="font-medium text-foreground">Cash on Delivery (COD)</span>.
              No credit card, debit card, UPI, or bank account credentials are collected online.
              Payment is due in cash upon physical delivery.
            </li>
            <li>
              <span className="font-medium text-foreground">Shipping fee:</span> Orders with a
              subtotal of {formatCurrency(FREE_SHIPPING_THRESHOLD)} or more qualify for free
              shipping. Orders below {formatCurrency(FREE_SHIPPING_THRESHOLD)} include a flat{' '}
              {formatCurrency(FLAT_SHIPPING_FEE)} shipping fee.
            </li>
          </ul>
        </section>

        <section className="space-y-2 rounded-lg border border-border bg-background p-6">
          <h2 className="text-base font-semibold text-foreground">
            5. Order Cancellations and Returns
          </h2>
          <ul className="list-disc space-y-1.5 pl-5">
            <li>
              <span className="font-medium text-foreground">Cancellations:</span> You may cancel
              an order from your order details page before it is marked as shipped. Once an order
              is shipped, it can no longer be cancelled online.
            </li>
            <li>
              <span className="font-medium text-foreground">Returns:</span> Return requests may
              be submitted from your order details page within {RETURN_WINDOW_DAYS} days of the
              recorded delivery timestamp. Return approval and completion are reviewed by the store
              administrator.
            </li>
          </ul>
        </section>

        <section className="space-y-2 rounded-lg border border-border bg-background p-6">
          <h2 className="text-base font-semibold text-foreground">
            6. Product Reviews
          </h2>
          <p>
            Product reviews may only be submitted by signed-in customers who have a delivered order
            containing the reviewed item. Reviews must reflect genuine product feedback and may be
            removed if they violate applicable law or store rules.
          </p>
        </section>

        <section className="space-y-2 rounded-lg border border-border bg-surface p-6">
          <h2 className="text-base font-semibold text-foreground">
            7. Governing Law and Contact
          </h2>
          <p>
            These Terms are governed by the laws of{' '}
            <span className="font-medium text-foreground">[Jurisdiction / Governing Law]</span>.
            For support, order inquiries, or legal notices, contact{' '}
            <span className="font-medium text-foreground">[Business Name]</span> at{' '}
            <span className="font-medium text-foreground">[Contact Email]</span> or{' '}
            <span className="font-medium text-foreground">[Business Address]</span>.
          </p>
        </section>
      </div>

      <div className="flex flex-wrap items-center gap-3 border-t border-border pt-6 text-sm">
        <Link
          href="/privacy"
          className="font-medium text-accent transition-colors duration-150 hover:underline"
        >
          Read Privacy Policy
        </Link>
        <span className="text-border-strong" aria-hidden="true">
          |
        </span>
        <Link
          href="/contact"
          className="font-medium text-accent transition-colors duration-150 hover:underline"
        >
          Contact Support
        </Link>
      </div>
    </div>
  );
}
