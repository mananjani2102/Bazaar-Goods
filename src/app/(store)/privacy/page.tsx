import type { Metadata } from 'next';
import Link from 'next/link';
import { AlertTriangle } from 'lucide-react';
import { RETURN_WINDOW_DAYS } from '@/lib/config';

export const ensureStatic = 'prefetch';

export const metadata: Metadata = {
  title: 'Privacy Policy',
  description:
    'Privacy policy describing how Bazaar Goods handles user accounts, shipping details, session cookies, localStorage cart data, and Cash on Delivery orders.',
};

export default function PrivacyPolicyPage() {
  return (
    <div className="mx-auto max-w-4xl space-y-8 px-4 py-12 sm:px-6 lg:px-8">
      <div className="space-y-3 border-b border-border pb-6">
        <p className="text-xs font-semibold uppercase tracking-wider text-accent">
          Legal
        </p>
        <h1 className="text-3xl font-semibold tracking-tight text-foreground">
          Privacy Policy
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
            This Privacy Policy template accurately describes the technical behavior of this
            application. Replace every bracketed placeholder with your actual business details
            and have the final text reviewed by a qualified legal advisor before using this site
            for real commercial operations.
          </p>
        </div>
      </div>

      <div className="space-y-6 text-sm leading-6 text-secondary">
        <section className="space-y-2 rounded-lg border border-border bg-background p-6">
          <h2 className="text-base font-semibold text-foreground">
            1. Store Operator and Scope
          </h2>
          <p>
            This storefront is operated by{' '}
            <span className="font-medium text-foreground">[Business Name]</span>, located at{' '}
            <span className="font-medium text-foreground">[Business Address]</span>. This
            policy explains what personal information is collected when you browse products,
            create an account, place Cash on Delivery orders, or post product reviews on this
            website.
          </p>
        </section>

        <section className="space-y-2 rounded-lg border border-border bg-background p-6">
          <h2 className="text-base font-semibold text-foreground">
            2. Account Information and Authentication
          </h2>
          <ul className="list-disc space-y-1.5 pl-5">
            <li>
              <span className="font-medium text-foreground">Email and password accounts:</span>{' '}
              When you register directly, we store your full name, email address, account role,
              and a bcrypt-hashed version of your password. Plain-text passwords are never stored.
            </li>
            <li>
              <span className="font-medium text-foreground">Google sign-in:</span> If you
              choose to sign in with Google OAuth, we receive and store your name, email
              address, and optional Google profile image URL to create or link your customer
              account.
            </li>
            <li>
              <span className="font-medium text-foreground">Session cookies:</span> Signed-in
              sessions are maintained using Auth.js HTTP-only JWT session cookies. These cookies
              are strictly used for authentication and access control, not for advertising.
            </li>
          </ul>
        </section>

        <section className="space-y-2 rounded-lg border border-border bg-background p-6">
          <h2 className="text-base font-semibold text-foreground">
            3. Shipping and Order Data
          </h2>
          <p>
            When you place an order at checkout, we collect the shipping details required to
            deliver your order: full name, phone number, street address line, city, state, and
            pincode. We also retain order line items, order totals, cancellation reasons, return
            requests submitted within {RETURN_WINDOW_DAYS} days of delivery, and order status
            history.
          </p>
        </section>

        <section className="space-y-2 rounded-lg border border-border bg-background p-6">
          <h2 className="text-base font-semibold text-foreground">
            4. No Payment Card or Bank Details Stored
          </h2>
          <p>
            This store accepts <span className="font-medium text-foreground">Cash on Delivery (COD) only</span>.
            No credit card numbers, debit card numbers, CVV codes, UPI IDs, or bank account
            details are collected, processed, or stored by this application.
          </p>
        </section>

        <section className="space-y-2 rounded-lg border border-border bg-background p-6">
          <h2 className="text-base font-semibold text-foreground">
            5. Browser Storage (localStorage) for Cart and Wishlist
          </h2>
          <p>
            We use client-side <code className="rounded bg-muted px-1.5 py-0.5 text-xs text-foreground">localStorage</code>{' '}
            to keep your shopping cart and wishlist items available in your browser while browsing
            as a guest. When you sign in, items in your local cart are synced to your database
            cart associated with your user account. No third-party ad trackers or behavioral
            tracking pixels are used.
          </p>
        </section>

        <section className="space-y-2 rounded-lg border border-border bg-background p-6">
          <h2 className="text-base font-semibold text-foreground">
            6. Verified-Buyer Reviews
          </h2>
          <p>
            When you submit a review for a delivered product, your display name, star rating, and
            written comment are stored in our database and shown publicly on that product page.
          </p>
        </section>

        <section className="space-y-2 rounded-lg border border-border bg-surface p-6">
          <h2 className="text-base font-semibold text-foreground">
            7. Contact and Jurisdiction
          </h2>
          <p>
            For questions about your stored account or order information, or to request data
            correction or removal, contact{' '}
            <span className="font-medium text-foreground">[Business Name]</span> at{' '}
            <span className="font-medium text-foreground">[Contact Email]</span> or by mail at{' '}
            <span className="font-medium text-foreground">[Business Address]</span>. This policy
            is governed by{' '}
            <span className="font-medium text-foreground">[Jurisdiction / Governing Law]</span>.
          </p>
        </section>
      </div>

      <div className="flex flex-wrap items-center gap-3 border-t border-border pt-6 text-sm">
        <Link
          href="/terms"
          className="font-medium text-accent transition-colors duration-150 hover:underline"
        >
          Read Terms of Service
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
