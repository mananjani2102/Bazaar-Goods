import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, Clock, Mail, MapPin, Package, Phone } from 'lucide-react';
import { OwnerPlaceholder } from '@/components/store/OwnerPlaceholder';
import { RETURN_WINDOW_DAYS } from '@/lib/config';

export const ensureStatic = 'prefetch';

export const metadata: Metadata = {
  title: 'Contact',
  description:
    'Contact details and support hours for Bazaar Goods order and product inquiries.',
};

const SUPPORT_CHANNELS = [
  {
    title: 'Email Support',
    description: 'Order questions, return follow-ups, and data requests.',
    placeholder: '[Contact Email]',
    icon: Mail,
  },
  {
    title: 'Phone Support',
    description: 'Direct telephone assistance for delivery inquiries.',
    placeholder: '[Support Phone]',
    icon: Phone,
  },
  {
    title: 'Support Hours',
    description: 'Operating hours for customer support responses.',
    placeholder: '[Support Hours]',
    icon: Clock,
  },
  {
    title: 'Business Address',
    description: 'Registered store operator address for correspondence.',
    placeholder: '[Business Address]',
    icon: MapPin,
  },
];

export default function ContactPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-16">
      <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12 lg:gap-12">
        <aside className="lg:sticky lg:top-24 lg:col-span-4">
          <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#1B4332]">
            CUSTOMER SUPPORT
          </p>
          <h1 className="mt-2 text-3xl font-semibold leading-[1.15] tracking-[-0.025em] text-[#151513] sm:text-4xl">
            Reach customer support.
          </h1>
          <p className="mt-4 text-[15px] leading-[1.65] text-[#55534C]">
            For questions about existing Cash on Delivery orders, pre-shipment
            cancellations, {RETURN_WINDOW_DAYS}-day post-delivery returns, or
            product details, contact{' '}
            <OwnerPlaceholder label="[Business Name]" /> using the channels
            listed here.
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-[#E6E3DB] pt-5 text-xs font-medium">
            <Link
              href="/about"
              className="text-[#55534C] underline-offset-4 transition-colors duration-150 hover:text-[#1B4332] hover:underline"
            >
              About Bazaar Goods
            </Link>
            <Link
              href="/terms#cancellations-and-returns"
              className="text-[#55534C] underline-offset-4 transition-colors duration-150 hover:text-[#1B4332] hover:underline"
            >
              Return &amp; Cancellation Terms
            </Link>
          </div>
        </aside>

        <div className="space-y-6 lg:col-span-8">
          <section
            aria-label="Support channels"
            className="divide-y divide-[#EFECE6] overflow-hidden rounded-lg border border-[#E6E3DB] bg-white"
          >
            {SUPPORT_CHANNELS.map((channel) => {
              const ChannelIcon = channel.icon;
              return (
                <div
                  key={channel.title}
                  className="flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between sm:gap-6 sm:px-6"
                >
                  <div className="flex items-start gap-4 sm:items-center">
                    <span
                      className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-[#F3F1EC] text-[#1B4332]"
                      aria-hidden="true"
                    >
                      <ChannelIcon className="h-[18px] w-[18px]" />
                    </span>
                    <div className="min-w-0">
                      <h2 className="text-sm font-semibold text-[#151513]">
                        {channel.title}
                      </h2>
                      <p className="mt-0.5 text-xs leading-5 text-[#55534C]">
                        {channel.description}
                      </p>
                    </div>
                  </div>

                  <div className="pl-14 sm:shrink-0 sm:pl-0">
                    <OwnerPlaceholder label={channel.placeholder} />
                  </div>
                </div>
              );
            })}
          </section>

          <section
            aria-labelledby="self-service-orders-heading"
            className="flex flex-col justify-between gap-4 rounded-lg border border-[#C4DDD0] bg-[#EAF3EE] p-5 sm:flex-row sm:items-center"
          >
            <div className="flex items-start gap-3.5">
              <span
                className="mt-0.5 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-[#C4DDD0] bg-white text-[#1B4332]"
                aria-hidden="true"
              >
                <Package className="h-[18px] w-[18px]" />
              </span>
              <div className="space-y-1">
                <h2
                  id="self-service-orders-heading"
                  className="text-sm font-semibold text-[#151513]"
                >
                  Self-Service Order Management
                </h2>
                <p className="text-sm leading-6 text-[#45433D]">
                  Signed-in shoppers can check live order status, cancel pending
                  orders before dispatch, or request a {RETURN_WINDOW_DAYS}-day
                  return directly.
                </p>
              </div>
            </div>

            <Link
              href="/orders"
              className="group inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-md bg-[#1B4332] px-4 text-sm font-medium text-white transition-colors duration-150 hover:bg-[#133124] active:bg-[#0D241A] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B4332] sm:h-10"
            >
              <span>My Orders</span>
              <ArrowRight
                className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-0.5 motion-reduce:transition-none motion-reduce:group-hover:translate-x-0"
                aria-hidden="true"
              />
            </Link>
          </section>
        </div>
      </div>
    </div>
  );
}
