'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Boxes, ClipboardList, LayoutDashboard } from 'lucide-react';
import { cn } from '@/lib/cn';

const ADMIN_NAV_ITEMS = [
  { label: 'Dashboard', href: '/admin', icon: LayoutDashboard, exact: true },
  { label: 'Products', href: '/admin/products', icon: Boxes, exact: false },
  { label: 'Orders', href: '/admin/orders', icon: ClipboardList, exact: false },
];

export function AdminSidebar() {
  const pathname = usePathname();

  return (
    <aside
      aria-label="Admin navigation"
      className="w-full shrink-0 border-b border-[#E2E8F0] bg-[#F1F5F9] md:w-52 md:border-b-0 md:border-r"
    >
      <div className="p-2.5 md:sticky md:top-14 md:p-3">
        <p className="hidden px-2.5 pb-2 text-[11px] font-semibold uppercase tracking-[0.08em] text-[#64748B] md:block">
          Management
        </p>
        <nav className="flex flex-row gap-1 overflow-x-auto md:flex-col">
          {ADMIN_NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = item.exact
              ? pathname === item.href
              : pathname === item.href || pathname.startsWith(`${item.href}/`);

            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={isActive ? 'page' : undefined}
                className={cn(
                  'flex shrink-0 items-center gap-2 rounded-md px-2.5 py-2 text-[13px] whitespace-nowrap transition-colors duration-150',
                  isActive
                    ? 'bg-[#0F172A] font-semibold text-white'
                    : 'font-medium text-[#475569] hover:bg-[#E2E8F0]/75 hover:text-[#0F172A]'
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
