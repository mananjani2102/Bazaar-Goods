import type { Metadata } from 'next';
import { LegalDocumentLayout } from '@/components/store/LegalDocumentLayout';
import type { LegalSectionItem } from '@/components/store/LegalSectionNav';
import { OwnerPlaceholder } from '@/components/store/OwnerPlaceholder';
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

const TERMS_SECTIONS: LegalSectionItem[] = [
  { id: 'operator-and-acceptance', label: '1. Store Operator and Acceptance' },
  { id: 'customer-accounts', label: '2. Customer Accounts' },
  {
    id: 'pricing-and-inventory',
    label: '3. Pricing, Inventory, and Server Validation',
  },
  { id: 'cod-and-shipping', label: '4. Cash on Delivery and Shipping Fees' },
  {
    id: 'cancellations-and-returns',
    label: '5. Order Cancellations and Returns',
  },
  { id: 'product-reviews', label: '6. Product Reviews' },
  { id: 'governing-law-and-contact', label: '7. Governing Law and Contact' },
];

export default function TermsOfServicePage() {
  const freeShippingLabel = formatCurrency(FREE_SHIPPING_THRESHOLD);
  const flatShippingLabel = formatCurrency(FLAT_SHIPPING_FEE);

  return (
    <LegalDocumentLayout
      title="Terms of Service"
      summary="Terms governing customer accounts, server-validated INR pricing, Cash on Delivery ordering, cancellations, and post-delivery returns."
      noticeTitle="Legal Review Required Before Commercial Use"
      noticeBody="These Terms of Service reflect the actual ordering, payment, cancellation, and return rules implemented in this application. Replace all bracketed placeholders with your business details and obtain legal review before commercial deployment."
      sections={TERMS_SECTIONS}
      crossLinks={[
        {
          href: '/privacy',
          label: 'Read Privacy Policy',
          description: 'How accounts, cookies, and localStorage data are handled.',
        },
        {
          href: '/contact',
          label: 'Contact Support',
          description: 'Order support hours, email, phone, and mailing address.',
        },
      ]}
    >
      <section className="py-7">
        <h2
          id="operator-and-acceptance"
          className="scroll-mt-24 text-lg font-semibold tracking-[-0.015em] text-[#151513]"
        >
          1. Store Operator and Acceptance
        </h2>
        <div className="mt-3 max-w-[68ch] space-y-3 text-[15px] leading-[1.7] text-[#55534C]">
          <p>
            By creating an account or placing an order on this website, you
            agree to these Terms of Service with{' '}
            <OwnerPlaceholder label="[Business Name]" />, operating from{' '}
            <OwnerPlaceholder label="[Business Address]" />.
          </p>
        </div>
      </section>

      <section className="py-7">
        <h2
          id="customer-accounts"
          className="scroll-mt-24 text-lg font-semibold tracking-[-0.015em] text-[#151513]"
        >
          2. Customer Accounts
        </h2>
        <div className="mt-3 max-w-[68ch] space-y-3 text-[15px] leading-[1.7] text-[#55534C]">
          <p>
            You may register using your name, email address, and password, or
            sign in with an authorized Google account. You are responsible for
            maintaining the confidentiality of your login credentials and
            ensuring that the shipping name, phone number, and delivery address
            you provide at checkout are accurate.
          </p>
        </div>
      </section>

      <section className="py-7">
        <h2
          id="pricing-and-inventory"
          className="scroll-mt-24 text-lg font-semibold tracking-[-0.015em] text-[#151513]"
        >
          3. Pricing, Inventory, and Server Validation
        </h2>
        <div className="mt-3 max-w-[68ch] space-y-3 text-[15px] leading-[1.7] text-[#55534C]">
          <p>
            All product prices are listed in Indian Rupees (INR). Product
            availability, active catalog status, unit prices, shipping fees, and
            order totals are verified on the server when an order is placed.
            Stock is reserved atomically at checkout; if an item becomes
            unavailable or out of stock, the order will not be created.
          </p>
        </div>
      </section>

      <section className="py-7">
        <h2
          id="cod-and-shipping"
          className="scroll-mt-24 text-lg font-semibold tracking-[-0.015em] text-[#151513]"
        >
          4. Cash on Delivery Payment and Shipping Fees
        </h2>
        <div className="mt-3 max-w-[68ch] space-y-3 text-[15px] leading-[1.7] text-[#55534C]">
          <ul className="list-disc space-y-2.5 pl-5">
            <li>
              <strong className="font-semibold text-[#151513]">
                Payment method:
              </strong>{' '}
              Orders are accepted strictly via{' '}
              <strong className="font-semibold text-[#151513]">
                Cash on Delivery (COD)
              </strong>
              . No credit card, debit card, UPI, or bank account credentials are
              collected online. Payment is due in cash upon physical delivery.
            </li>
            <li className="tabular-nums">
              <strong className="font-semibold text-[#151513]">
                Shipping fee:
              </strong>{' '}
              Orders with a subtotal of {freeShippingLabel} or more qualify for
              free shipping. Orders below {freeShippingLabel} include a flat{' '}
              {flatShippingLabel} shipping fee.
            </li>
          </ul>
        </div>
      </section>

      <section className="py-7">
        <h2
          id="cancellations-and-returns"
          className="scroll-mt-24 text-lg font-semibold tracking-[-0.015em] text-[#151513]"
        >
          5. Order Cancellations and Returns
        </h2>
        <div className="mt-3 max-w-[68ch] space-y-3 text-[15px] leading-[1.7] text-[#55534C]">
          <ul className="list-disc space-y-2.5 pl-5">
            <li>
              <strong className="font-semibold text-[#151513]">
                Cancellations:
              </strong>{' '}
              You may cancel an order from your order details page before it is
              marked as shipped. Once an order is shipped, it can no longer be
              cancelled online.
            </li>
            <li>
              <strong className="font-semibold text-[#151513]">Returns:</strong>{' '}
              Return requests may be submitted from your order details page
              within {RETURN_WINDOW_DAYS} days of the recorded delivery
              timestamp. Return approval and completion are reviewed by the
              store administrator.
            </li>
          </ul>
        </div>
      </section>

      <section className="py-7">
        <h2
          id="product-reviews"
          className="scroll-mt-24 text-lg font-semibold tracking-[-0.015em] text-[#151513]"
        >
          6. Product Reviews
        </h2>
        <div className="mt-3 max-w-[68ch] space-y-3 text-[15px] leading-[1.7] text-[#55534C]">
          <p>
            Product reviews may only be submitted by signed-in customers who
            have a delivered order containing the reviewed item. Reviews must
            reflect genuine product feedback and may be removed if they violate
            applicable law or store rules.
          </p>
        </div>
      </section>

      <section className="py-7">
        <h2
          id="governing-law-and-contact"
          className="scroll-mt-24 text-lg font-semibold tracking-[-0.015em] text-[#151513]"
        >
          7. Governing Law and Contact
        </h2>
        <div className="mt-3 max-w-[68ch] space-y-3 text-[15px] leading-[1.7] text-[#55534C]">
          <p>
            These Terms are governed by the laws of{' '}
            <OwnerPlaceholder label="[Jurisdiction]" />. For support, order
            inquiries, or legal notices, contact{' '}
            <OwnerPlaceholder label="[Business Name]" /> at{' '}
            <OwnerPlaceholder label="[Contact Email]" /> or{' '}
            <OwnerPlaceholder label="[Business Address]" />.
          </p>
        </div>
      </section>
    </LegalDocumentLayout>
  );
}
