import type { Metadata } from 'next';
import Link from 'next/link';
import { Clock, Mail, MapPin, Phone } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Contact',
  description:
    'Contact details and support hours for Bazaar Goods order and product inquiries.',
};

export default function ContactPage() {
  return (
    <div className="mx-auto max-w-4xl space-y-8 px-4 py-12 sm:px-6 lg:px-8">
      <div className="space-y-3 border-b border-border pb-6">
        <p className="text-xs font-semibold uppercase tracking-wider text-accent">
          Contact
        </p>
        <h1 className="text-3xl font-semibold tracking-tight text-foreground">
          Reach customer support.
        </h1>
        <p className="text-base leading-6 text-secondary">
          For questions about existing Cash on Delivery orders, returns, or
          product details, contact [Business Name] using the channels below.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="rounded-lg border border-border bg-background p-5">
          <div className="flex items-center gap-2.5 text-sm font-semibold text-foreground">
            <Mail className="h-4 w-4 text-accent" aria-hidden="true" />
            <span>Email Support</span>
          </div>
          <p className="mt-2 text-sm text-secondary">[Contact Email]</p>
        </div>

        <div className="rounded-lg border border-border bg-background p-5">
          <div className="flex items-center gap-2.5 text-sm font-semibold text-foreground">
            <Phone className="h-4 w-4 text-accent" aria-hidden="true" />
            <span>Phone Support</span>
          </div>
          <p className="mt-2 text-sm text-secondary">[Support Phone]</p>
        </div>

        <div className="rounded-lg border border-border bg-background p-5">
          <div className="flex items-center gap-2.5 text-sm font-semibold text-foreground">
            <Clock className="h-4 w-4 text-accent" aria-hidden="true" />
            <span>Support Hours</span>
          </div>
          <p className="mt-2 text-sm text-secondary">[Support Hours]</p>
        </div>

        <div className="rounded-lg border border-border bg-background p-5">
          <div className="flex items-center gap-2.5 text-sm font-semibold text-foreground">
            <MapPin className="h-4 w-4 text-accent" aria-hidden="true" />
            <span>Business Address</span>
          </div>
          <p className="mt-2 text-sm text-secondary">[Business Address]</p>
        </div>
      </div>

      <div className="rounded-lg border border-border bg-surface p-5 text-sm text-secondary">
        <p>
          Signed-in customers can also check live order status, cancel pending
          orders, or request a return directly from{' '}
          <Link
            href="/orders"
            className="font-medium text-accent transition-colors duration-150 hover:underline"
          >
            My Orders
          </Link>
          .
        </p>
      </div>
    </div>
  );
}
