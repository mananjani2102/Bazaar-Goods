'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Heart, Package, User } from 'lucide-react';
import { cn } from '@/lib/cn';

const ACCOUNT_NAV_ITEMS = [
  { label: 'My Orders', href: '/orders', icon: Package },
  { label: 'Profile', href: '/account', icon: User },
  { label: 'Wishlist', href: '/wishlist', icon: Heart },
];

export function AccountSidebar() {
  const pathname = usePathname();

  return (
    <aside
      aria-label="Account navigation"
      className="w-full shrink-0 md:sticky md:top-24 md:w-56"
    >
      <div className="rounded-lg border border-border bg-background p-2 shadow-[var(--shadow-card)]">
        <p className="hidden px-3 py-2 text-[11px] font-semibold uppercase tracking-[0.08em] text-subtle-text md:block">
          Account
        </p>
        <nav className="flex flex-row gap-1 overflow-x-auto md:mt-0.5 md:flex-col">
          {ACCOUNT_NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive =
              pathname === item.href || pathname.startsWith(`${item.href}/`);

            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={isActive ? 'page' : undefined}
                className={cn(
                  'flex shrink-0 items-center gap-2.5 rounded-md border px-3 py-2 text-sm whitespace-nowrap transition-colors duration-150',
                  isActive
                    ? 'border-accent-subtle-border bg-accent-subtle font-semibold text-accent'
                    : 'border-transparent font-medium text-secondary hover:bg-surface hover:text-foreground'
                )}
              >
                <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>
    </aside>
  );
}
