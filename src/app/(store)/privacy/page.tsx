import type { Metadata } from 'next';
import { LegalDocumentLayout } from '@/components/store/LegalDocumentLayout';
import type { LegalSectionItem } from '@/components/store/LegalSectionNav';
import { OwnerPlaceholder } from '@/components/store/OwnerPlaceholder';
import { RETURN_WINDOW_DAYS } from '@/lib/config';

export const ensureStatic = 'prefetch';

export const metadata: Metadata = {
  title: 'Privacy Policy',
  description:
    'Privacy policy describing how Bazaar Goods handles user accounts, shipping details, session cookies, localStorage cart data, and Cash on Delivery orders.',
};

const PRIVACY_SECTIONS: LegalSectionItem[] = [
  { id: 'operator-and-scope', label: '1. Store Operator and Scope' },
  {
    id: 'account-and-authentication',
    label: '2. Account Information and Authentication',
  },
  { id: 'shipping-and-order-data', label: '3. Shipping and Order Data' },
  {
    id: 'no-payment-card-storage',
    label: '4. No Payment Card or Bank Details Stored',
  },
  { id: 'browser-storage', label: '5. Browser Storage (localStorage)' },
  { id: 'verified-buyer-reviews', label: '6. Verified-Buyer Reviews' },
  { id: 'contact-and-jurisdiction', label: '7. Contact and Jurisdiction' },
];

export default function PrivacyPolicyPage() {
  return (
    <LegalDocumentLayout
      title="Privacy Policy"
      summary="How Bazaar Goods handles customer accounts, shipping details, session cookies, localStorage cart data, and Cash on Delivery orders."
      noticeTitle="Legal Review Required Before Commercial Use"
      noticeBody="This Privacy Policy template accurately describes the technical behavior of this application. Replace every bracketed placeholder with your actual business details and have the final text reviewed by a qualified legal advisor before using this site for real commercial operations."
      sections={PRIVACY_SECTIONS}
      crossLinks={[
        {
          href: '/terms',
          label: 'Read Terms of Service',
          description: 'Cash on Delivery, shipping, cancellations, and returns.',
        },
        {
          href: '/contact',
          label: 'Contact Support',
          description: 'Request data correction, deletion, or order assistance.',
        },
      ]}
    >
      <section className="py-7">
        <h2
          id="operator-and-scope"
          className="scroll-mt-24 text-lg font-semibold tracking-[-0.015em] text-[#151513]"
        >
          1. Store Operator and Scope
        </h2>
        <div className="mt-3 max-w-[68ch] space-y-3 text-[15px] leading-[1.7] text-[#55534C]">
          <p>
            This storefront is operated by{' '}
            <OwnerPlaceholder label="[Business Name]" />, located at{' '}
            <OwnerPlaceholder label="[Business Address]" />. This policy
            explains what personal information is collected when you browse
            products, create an account, place Cash on Delivery orders, or post
            product reviews on this website.
          </p>
        </div>
      </section>

      <section className="py-7">
        <h2
          id="account-and-authentication"
          className="scroll-mt-24 text-lg font-semibold tracking-[-0.015em] text-[#151513]"
        >
          2. Account Information and Authentication
        </h2>
        <div className="mt-3 max-w-[68ch] space-y-3 text-[15px] leading-[1.7] text-[#55534C]">
          <ul className="list-disc space-y-2.5 pl-5">
            <li>
              <strong className="font-semibold text-[#151513]">
                Email and password accounts:
              </strong>{' '}
              When you register directly, we store your full name, email
              address, account role, and a bcrypt-hashed version of your
              password. Plain-text passwords are never stored.
            </li>
            <li>
              <strong className="font-semibold text-[#151513]">
                Google sign-in:
              </strong>{' '}
              If you choose to sign in with Google OAuth, we receive and store
              your name, email address, and optional Google profile image URL to
              create or link your customer account.
            </li>
            <li>
              <strong className="font-semibold text-[#151513]">
                Session cookies:
              </strong>{' '}
              Signed-in sessions are maintained using Auth.js HTTP-only JWT
              session cookies. These cookies are strictly used for
              authentication and access control, not for advertising.
            </li>
          </ul>
        </div>
      </section>

      <section className="py-7">
        <h2
          id="shipping-and-order-data"
          className="scroll-mt-24 text-lg font-semibold tracking-[-0.015em] text-[#151513]"
        >
          3. Shipping and Order Data
        </h2>
        <div className="mt-3 max-w-[68ch] space-y-3 text-[15px] leading-[1.7] text-[#55534C]">
          <p>
            When you place an order at checkout, we collect the shipping details
            required to deliver your order: full name, phone number, street
            address line, city, state, and pincode. We also retain order line
            items, order totals, cancellation reasons, return requests submitted
            within {RETURN_WINDOW_DAYS} days of delivery, and order status
            history.
          </p>
        </div>
      </section>

      <section className="py-7">
        <h2
          id="no-payment-card-storage"
          className="scroll-mt-24 text-lg font-semibold tracking-[-0.015em] text-[#151513]"
        >
          4. No Payment Card or Bank Details Stored
        </h2>
        <div className="mt-3 max-w-[68ch] space-y-3 text-[15px] leading-[1.7] text-[#55534C]">
          <p>
            This store accepts{' '}
            <strong className="font-semibold text-[#151513]">
              Cash on Delivery (COD) only
            </strong>
            . No credit card numbers, debit card numbers, CVV codes, UPI IDs, or
            bank account details are collected, processed, or stored by this
            application.
          </p>
        </div>
      </section>

      <section className="py-7">
        <h2
          id="browser-storage"
          className="scroll-mt-24 text-lg font-semibold tracking-[-0.015em] text-[#151513]"
        >
          5. Browser Storage (localStorage) for Cart and Wishlist
        </h2>
        <div className="mt-3 max-w-[68ch] space-y-3 text-[15px] leading-[1.7] text-[#55534C]">
          <p>
            We use client-side{' '}
            <code className="rounded border border-[#E6E3DB] bg-[#F3F1EC] px-1.5 py-0.5 font-mono text-xs text-[#151513]">
              localStorage
            </code>{' '}
            to keep your shopping cart and wishlist items available in your
            browser while browsing as a guest. When you sign in, items in your
            local cart are synced to your database cart associated with your
            user account. No third-party ad trackers or behavioral tracking
            pixels are used.
          </p>
        </div>
      </section>

      <section className="py-7">
        <h2
          id="verified-buyer-reviews"
          className="scroll-mt-24 text-lg font-semibold tracking-[-0.015em] text-[#151513]"
        >
          6. Verified-Buyer Reviews
        </h2>
        <div className="mt-3 max-w-[68ch] space-y-3 text-[15px] leading-[1.7] text-[#55534C]">
          <p>
            When you submit a review for a delivered product, your display name,
            star rating, and written comment are stored in our database and
            shown publicly on that product page.
          </p>
        </div>
      </section>

      <section className="py-7">
        <h2
          id="contact-and-jurisdiction"
          className="scroll-mt-24 text-lg font-semibold tracking-[-0.015em] text-[#151513]"
        >
          7. Contact and Jurisdiction
        </h2>
        <div className="mt-3 max-w-[68ch] space-y-3 text-[15px] leading-[1.7] text-[#55534C]">
          <p>
            For questions about your stored account or order information, or to
            request data correction or removal, contact{' '}
            <OwnerPlaceholder label="[Business Name]" /> at{' '}
            <OwnerPlaceholder label="[Contact Email]" /> or by mail at{' '}
            <OwnerPlaceholder label="[Business Address]" />. This policy is
            governed by the laws of <OwnerPlaceholder label="[Jurisdiction]" />.
          </p>
        </div>
      </section>
    </LegalDocumentLayout>
  );
}
