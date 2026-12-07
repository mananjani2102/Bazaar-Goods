import type { Metadata } from 'next';
import { CartPageClient } from '@/components/cart/CartPageClient';

export const metadata: Metadata = {
  title: 'Shopping Cart',
  description:
    'Review items in your shopping cart, adjust quantities, and proceed to Cash on Delivery checkout.',
  robots: { index: false, follow: false },
};

export default function CartPage() {
  return <CartPageClient />;
}
