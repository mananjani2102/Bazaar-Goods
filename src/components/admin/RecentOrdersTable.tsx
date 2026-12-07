import Link from 'next/link';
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
      className="rounded-md border border-[#D5D9DF] bg-background"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#D5D9DF] px-4 py-3">
        <div>
          <h2
            id="recent-orders-heading"
            className="text-sm font-semibold text-foreground"
          >
            Recent Orders
          </h2>
          <p className="text-xs text-secondary">
            {orders.length === 0
              ? 'No orders recorded yet'
              : `Latest ${orders.length} ${orders.length === 1 ? 'order' : 'orders'}`}
          </p>
        </div>

        <Link
          href="/admin/orders?status=all"
          className="text-xs font-medium text-accent hover:underline"
        >
          View all orders
        </Link>
      </div>

      {orders.length === 0 ? (
        <div className="px-4 py-6 text-xs text-secondary">
          No orders have been placed yet.
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-[13px]">
            <thead className="border-b border-[#D5D9DF] bg-[#F8F9FA] text-[11px] font-semibold uppercase tracking-wider text-secondary">
              <tr>
                <th scope="col" className="px-4 py-2.5">
                  Order
                </th>
                <th scope="col" className="px-4 py-2.5">
                  Customer
                </th>
                <th scope="col" className="px-4 py-2.5">
                  Date
                </th>
                <th scope="col" className="px-4 py-2.5 text-right">
                  Items
                </th>
                <th scope="col" className="px-4 py-2.5 text-right">
                  Total
                </th>
                <th scope="col" className="px-4 py-2.5">
                  Status
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5E7EB]">
              {orders.map((order) => {
                const customer = getCustomerDisplay(order.user);
                const itemCount = countOrderItems(order.items);

                return (
                  <tr
                    key={order.id}
                    className="transition-colors duration-150 hover:bg-[#F8F9FA]"
                  >
                    <td className="whitespace-nowrap px-4 py-2.5">
                      <Link
                        href={`/admin/orders/${order.id}`}
                        className="font-mono text-xs font-semibold text-foreground hover:text-accent hover:underline"
                      >
                        {order.orderNumber}
                      </Link>
                    </td>
                    <td className="px-4 py-2.5">
                      <p className="font-medium text-foreground">
                        {customer.name}
                      </p>
                      {customer.email ? (
                        <p className="text-[11px] text-secondary">
                          {customer.email}
                        </p>
                      ) : null}
                    </td>
                    <td className="whitespace-nowrap px-4 py-2.5 text-xs text-secondary tabular-nums">
                      {formatDateTime(order.createdAt)}
                    </td>
                    <td className="whitespace-nowrap px-4 py-2.5 text-right text-foreground tabular-nums">
                      {itemCount}
                    </td>
                    <td className="whitespace-nowrap px-4 py-2.5 text-right font-semibold text-foreground tabular-nums">
                      {formatCurrency(order.total)}
                    </td>
                    <td className="whitespace-nowrap px-4 py-2.5">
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
