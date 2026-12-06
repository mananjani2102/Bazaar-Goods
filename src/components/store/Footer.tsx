import Link from 'next/link';
import {
  FREE_SHIPPING_THRESHOLD,
  RETURN_WINDOW_DAYS,
  formatCurrency,
} from '@/lib/config';

const STORE_LINKS = [
  { label: 'Shop', href: '/products' },
  { label: 'Categories', href: '/categories' },
  { label: 'About', href: '/about' },
  { label: 'Contact', href: '/contact' },
];

const ACCOUNT_LINKS = [
  { label: 'My Orders', href: '/orders' },
  { label: 'Wishlist', href: '/wishlist' },
  { label: 'Profile', href: '/account' },
  { label: 'Cart', href: '/cart' },
];

const LEGAL_LINKS = [
  { label: 'Privacy Policy', href: '/privacy' },
  { label: 'Terms of Service', href: '/terms' },
];

export function Footer() {
  const freeShippingThreshold = formatCurrency(FREE_SHIPPING_THRESHOLD);

  return (
    <footer className="border-t border-border bg-surface">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-3">
            <p className="text-sm font-semibold tracking-[0.04em] text-foreground">
              BAZAAR GOODS
            </p>
            <p className="max-w-xs text-sm leading-relaxed text-secondary">
              Everyday goods across electronics, home, apparel, and accessories
              with Cash on Delivery across India.
            </p>
            <p className="text-xs font-medium text-subtle-text tabular-nums">
              Free shipping {freeShippingThreshold}+ · {RETURN_WINDOW_DAYS}-day
              returns
            </p>
          </div>

          <div>
            <h3 className="text-[11px] font-semibold uppercase tracking-[0.08em] text-subtle-text">
              Store
            </h3>
            <ul className="mt-3 space-y-2">
              {STORE_LINKS.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-sm text-secondary transition-colors duration-150 hover:text-foreground"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-[11px] font-semibold uppercase tracking-[0.08em] text-subtle-text">
              Account
            </h3>
            <ul className="mt-3 space-y-2">
              {ACCOUNT_LINKS.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-sm text-secondary transition-colors duration-150 hover:text-foreground"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-[11px] font-semibold uppercase tracking-[0.08em] text-subtle-text">
              Legal
            </h3>
            <ul className="mt-3 space-y-2">
              {LEGAL_LINKS.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-sm text-secondary transition-colors duration-150 hover:text-foreground"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-2 border-t border-border pt-6 text-xs text-subtle-text sm:flex-row sm:items-center">
          <p>2026 Bazaar Goods. All rights reserved.</p>
          <p>Cash on Delivery available across India.</p>
        </div>
      </div>
    </footer>
  );
}
