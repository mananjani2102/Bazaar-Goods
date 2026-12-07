import Link from 'next/link';
import { Badge } from '@/components/ui/Badge';
import { formatCurrency } from '@/lib/config';
import type { SerializedProduct } from '@/types';

export interface LowStockTableProps {
  products: SerializedProduct[];
}

export function LowStockTable({ products }: LowStockTableProps) {
  return (
    <section
      aria-labelledby="low-stock-heading"
      className="rounded-md border border-[#D5D9DF] bg-background"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#D5D9DF] px-4 py-3">
        <div>
          <h2
            id="low-stock-heading"
            className="text-sm font-semibold text-foreground"
          >
            Low-Stock Products
          </h2>
          <p className="text-xs text-secondary">
            Active catalog items with stock of 5 or fewer units
          </p>
        </div>

        <Link
          href="/admin/products"
          className="text-xs font-medium text-accent hover:underline"
        >
          Manage products
        </Link>
      </div>

      {products.length === 0 ? (
        <div className="px-4 py-6 text-xs text-secondary">
          All active products currently have more than 5 units in stock.
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-[13px]">
            <thead className="border-b border-[#D5D9DF] bg-[#F8F9FA] text-[11px] font-semibold uppercase tracking-wider text-secondary">
              <tr>
                <th scope="col" className="px-4 py-2.5">
                  Product
                </th>
                <th scope="col" className="px-4 py-2.5">
                  Category
                </th>
                <th scope="col" className="px-4 py-2.5 text-right">
                  Current Stock
                </th>
                <th scope="col" className="px-4 py-2.5 text-right">
                  Price
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5E7EB]">
              {products.map((product) => (
                <tr
                  key={product.id}
                  className="transition-colors duration-150 hover:bg-[#F8F9FA]"
                >
                  <td className="px-4 py-2.5">
                    <Link
                      href={`/admin/products/${product.id}/edit`}
                      className="font-medium text-foreground hover:text-accent hover:underline"
                    >
                      {product.name}
                    </Link>
                    <p className="text-[11px] text-secondary">
                      {product.brand}
                    </p>
                  </td>
                  <td className="whitespace-nowrap px-4 py-2.5 text-xs text-secondary">
                    {product.category}
                  </td>
                  <td className="whitespace-nowrap px-4 py-2.5 text-right">
                    {product.stock === 0 ? (
                      <Badge variant="danger" size="sm">
                        0 (Out of stock)
                      </Badge>
                    ) : (
                      <Badge
                        variant="warning"
                        size="sm"
                        className="tabular-nums"
                      >
                        {product.stock}
                      </Badge>
                    )}
                  </td>
                  <td className="whitespace-nowrap px-4 py-2.5 text-right font-medium text-foreground tabular-nums">
                    {formatCurrency(product.price)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
