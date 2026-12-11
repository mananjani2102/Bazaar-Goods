import { Suspense } from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { connection } from 'next/server';
import { ClipboardList, Plus } from 'lucide-react';
import { LowStockTable } from '@/components/admin/LowStockTable';
import { OrderStatsGrid } from '@/components/admin/OrderStatsGrid';
import { RecentOrdersTable } from '@/components/admin/RecentOrdersTable';
import {
  RevenueCardsSection,
  RevenueStripSkeleton,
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
    <div className="space-y-6" aria-label="Loading dashboard overview">
      <div className="space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <Skeleton className="h-3.5 w-48" />
          <Skeleton className="h-3.5 w-28" />
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-6">
          {Array.from({ length: 6 }, (_, index) => (
            <Skeleton key={index} className="h-24 w-full rounded-lg" />
          ))}
        </div>
        <Skeleton className="h-11 w-full rounded-lg" />
      </div>

      <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-12">
        <div className="xl:col-span-8">
          <Skeleton className="h-80 w-full rounded-lg" />
        </div>
        <div className="xl:col-span-4">
          <Skeleton className="h-80 w-full rounded-lg" />
        </div>
      </div>
    </div>
  );
}

async function AdminOverviewSection() {
  await connection();
  const stats = await getOrderAndOverviewStats();

  return (
    <div>
      <OrderStatsGrid stats={stats} />

      <div className="mt-6 grid grid-cols-1 items-start gap-6 xl:grid-cols-12">
        <div className="min-w-0 xl:col-span-8">
          <RecentOrdersTable orders={stats.recentOrders} />
        </div>
        <div className="min-w-0 xl:col-span-4">
          <LowStockTable products={stats.lowStockProducts} />
        </div>
      </div>
    </div>
  );
}

export default function AdminDashboardPage() {
  return (
    <div className="space-y-6">
      <header className="flex flex-col justify-between gap-3 border-b border-slate-200 pb-5 sm:flex-row sm:items-center">
        <div className="flex flex-wrap items-center gap-2.5">
          <h1 className="text-xl font-semibold tracking-tight text-slate-900">
            Dashboard
          </h1>
          <span className="inline-flex items-center rounded-md border border-slate-200 bg-white px-2.5 py-0.5 text-xs font-medium text-slate-600">
            Timezone: {APP_TIMEZONE} · COD Revenue Ledger
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/admin/orders?status=PENDING"
            className="inline-flex h-8 items-center gap-1.5 rounded-md border border-slate-300 bg-white px-3 text-xs font-medium text-slate-700 transition-colors duration-150 hover:bg-slate-50 hover:text-slate-900"
          >
            <ClipboardList
              className="h-3.5 w-3.5 text-slate-500"
              aria-hidden="true"
            />
            <span>Pending Orders</span>
          </Link>
          <Link
            href="/admin/products/new"
            className="inline-flex h-8 items-center gap-1.5 rounded-md bg-[#0F172A] px-3 text-xs font-medium text-white transition-colors duration-150 hover:bg-[#1E293B]"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Add Product</span>
          </Link>
        </div>
      </header>

      <Suspense fallback={<RevenueStripSkeleton />}>
        <RevenueCardsSection />
      </Suspense>

      <Suspense fallback={<AdminOverviewSkeleton />}>
        <AdminOverviewSection />
      </Suspense>
    </div>
  );
}
