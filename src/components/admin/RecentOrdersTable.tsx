import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { OrderStatusBadge } from '@/components/orders/OrderStatusBadge';
import { formatCurrency } from '@/lib/config';
import { formatDateTime } from '@/lib/date-ranges';
import type { SerializedOrder } from '@/types';

export interface RecentOrdersTableProps {
  orders: SerializedOrder[];
}

function getCustomerDisplay(user: SerializedOrder['user']): {
  name: string;
  email: string;
} {
  if (typeof user === 'object' && user !== null) {
    return {
      name: user.name || 'Customer',
      email: user.email || '',
    };
  }

  return {
    name: 'Customer',
    email: user || '',
  };
}

function countOrderItems(items: SerializedOrder['items']): number {
  return items.reduce((sum, item) => sum + item.quantity, 0);
}

export function RecentOrdersTable({ orders }: RecentOrdersTableProps) {
  return (
    <section
      aria-labelledby="recent-orders-heading"
      className="overflow-hidden rounded-lg border border-slate-200 bg-white"
    >
      <div className="border-b border-slate-200 px-4 py-3">
        <div className="flex items-center justify-between gap-3">
          <h2
            id="recent-orders-heading"
            className="text-sm font-semibold text-slate-900"
          >
            Recent orders
          </h2>
          <Link
            href="/admin/orders?status=ALL"
            className="inline-flex shrink-0 items-center gap-1 text-xs font-medium text-slate-700 transition-colors duration-150 hover:text-slate-900 hover:underline"
          >
            <span>View all</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>
        <p className="mt-0.5 text-xs text-slate-500">
          {orders.length === 0
            ? 'No orders recorded yet'
            : `Latest ${orders.length} ${orders.length === 1 ? 'order' : 'orders'}`}
        </p>
      </div>

      {orders.length === 0 ? (
        <div className="px-4 py-6 text-xs text-slate-500">
          No orders have been placed yet.
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-[13px]">
            <thead className="sticky top-0 z-10 border-b border-slate-200 bg-slate-50 text-xs font-medium uppercase tracking-wider text-slate-500">
              <tr>
                <th
                  scope="col"
                  className="sticky left-0 z-20 bg-slate-50 py-2.5 pl-4 pr-2.5"
                >
                  Order
                </th>
                <th scope="col" className="px-2.5 py-2.5">
                  Customer
                </th>
                <th scope="col" className="px-2.5 py-2.5">
                  Date
                </th>
                <th scope="col" className="px-2.5 py-2.5 text-right">
                  Items
                </th>
                <th scope="col" className="px-2.5 py-2.5 text-right">
                  Total
                </th>
                <th scope="col" className="py-2.5 pl-2.5 pr-4">
                  Status
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {orders.map((order) => {
                const customer = getCustomerDisplay(order.user);
                const itemCount = countOrderItems(order.items);

                return (
                  <tr
                    key={order.id}
                    className="group transition-colors duration-150 hover:bg-slate-50/80"
                  >
                    <td className="sticky left-0 z-10 whitespace-nowrap bg-white py-2.5 pl-4 pr-2.5 group-hover:bg-slate-50">
                      <Link
                        href={`/admin/orders/${order.id}`}
                        className="font-mono text-xs font-medium text-slate-900 hover:text-slate-700 hover:underline"
                      >
                        {order.orderNumber}
                      </Link>
                    </td>
                    <td className="max-w-[140px] px-2.5 py-2.5 min-[1400px]:max-w-[190px]">
                      <p className="truncate font-medium text-slate-900">
                        {customer.name}
                      </p>
                      {customer.email ? (
                        <p
                          title={customer.email}
                          className="truncate text-xs text-slate-500"
                        >
                          {customer.email}
                        </p>
                      ) : null}
                    </td>
                    <td className="px-2.5 py-2.5 text-xs text-slate-500 tabular-nums min-[1400px]:whitespace-nowrap">
                      {formatDateTime(order.createdAt)}
                    </td>
                    <td className="whitespace-nowrap px-2.5 py-2.5 text-right text-slate-700 tabular-nums">
                      {itemCount}
                    </td>
                    <td className="whitespace-nowrap px-2.5 py-2.5 text-right font-medium text-slate-900 tabular-nums">
                      {formatCurrency(order.total)}
                    </td>
                    <td className="whitespace-nowrap py-2.5 pl-2.5 pr-4">
                      <OrderStatusBadge status={order.status} size="sm" />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
