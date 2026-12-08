import { Suspense } from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { connection } from 'next/server';
import { LowStockTable } from '@/components/admin/LowStockTable';
import { OrderStatsGrid } from '@/components/admin/OrderStatsGrid';
import { RecentOrdersTable } from '@/components/admin/RecentOrdersTable';
import {
  RevenueCardsSection,
  RevenueCardsSkeleton,
} from '@/components/admin/RevenueCardsSection';
import { Skeleton } from '@/components/ui/Skeleton';
import { APP_TIMEZONE } from '@/lib/config';
import { getOrderAndOverviewStats } from '@/lib/services/stats.service';

export const metadata: Metadata = {
  title: 'Admin Dashboard',
  description:
    'Monitor COD revenue ledger totals, order pipeline counts, recent orders, and low-stock products.',
  robots: { index: false, follow: false },
};

function AdminOverviewSkeleton() {
  return (
    <div className="space-y-5" aria-label="Loading dashboard overview">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-6">
        {Array.from({ length: 6 }, (_, index) => (
          <Skeleton key={index} className="h-22 w-full" />
        ))}
      </div>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <Skeleton className="h-18 w-full" />
        <Skeleton className="h-18 w-full" />
      </div>
      <Skeleton className="h-64 w-full" />
      <Skeleton className="h-52 w-full" />
    </div>
  );
}

async function AdminOverviewSection() {
  await connection();
  const stats = await getOrderAndOverviewStats();

  return (
    <div className="space-y-5">
      <OrderStatsGrid stats={stats} />

      <section
        aria-label="Catalog and customer totals"
        className="grid grid-cols-1 gap-3 sm:grid-cols-2"
      >
        <div className="flex items-center justify-between gap-4 rounded-md border border-[#D5D9DF] bg-background px-4 py-3">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wider text-secondary">
              Total Active Products
            </p>
            <p className="mt-1 text-xl font-semibold text-foreground tabular-nums">
              {stats.totalProducts}
            </p>
          </div>
          <Link
            href="/admin/products"
            className="rounded border border-border-strong bg-surface px-2.5 py-1.5 text-xs font-medium text-foreground transition-colors duration-150 hover:bg-muted"
          >
            View products
          </Link>
        </div>

        <div className="flex items-center justify-between gap-4 rounded-md border border-[#D5D9DF] bg-background px-4 py-3">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wider text-secondary">
              Total Customers
            </p>
            <p className="mt-1 text-xl font-semibold text-foreground tabular-nums">
              {stats.totalCustomers}
            </p>
          </div>
          <span className="text-xs text-secondary">Registered USER role</span>
        </div>
      </section>

      <RecentOrdersTable orders={stats.recentOrders} />

      <LowStockTable products={stats.lowStockProducts} />
    </div>
  );
}

export default function AdminDashboardPage() {
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#D5D9DF] pb-3">
        <div>
          <h1 className="text-lg font-semibold tracking-tight text-foreground">
            Dashboard
          </h1>
          <p className="text-xs text-secondary">
            Store operations, revenue ledger, order pipeline, and inventory
            alerts.
          </p>
        </div>

        <p className="rounded border border-[#D5D9DF] bg-background px-2.5 py-1 text-xs font-medium text-secondary">
          Timezone: {APP_TIMEZONE}
        </p>
      </div>

      <Suspense fallback={<RevenueCardsSkeleton />}>
        <RevenueCardsSection />
      </Suspense>

      <Suspense fallback={<AdminOverviewSkeleton />}>
        <AdminOverviewSection />
      </Suspense>
    </div>
  );
}
