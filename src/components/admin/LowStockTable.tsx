import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import type { SerializedProduct } from '@/types';

export interface LowStockTableProps {
  products: SerializedProduct[];
}

export function LowStockTable({ products }: LowStockTableProps) {
  return (
    <section
      aria-labelledby="low-stock-heading"
      className="overflow-hidden rounded-lg border border-slate-200 bg-white"
    >
      <div className="border-b border-slate-200 px-4 py-3">
        <div className="flex items-center justify-between gap-3">
          <h2
            id="low-stock-heading"
            className="text-sm font-semibold text-slate-900"
          >
            Low stock (&lt;= 5)
          </h2>
          <Link
            href="/admin/products"
            className="inline-flex shrink-0 items-center gap-1 text-xs font-medium text-slate-700 transition-colors duration-150 hover:text-slate-900 hover:underline"
          >
            <span>Manage inventory</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>
        <p className="mt-0.5 text-xs text-slate-500">
          Active catalog items needing restock
        </p>
      </div>

      {products.length === 0 ? (
        <div className="px-4 py-6 text-xs text-slate-500">
          All active products have healthy stock.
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
                  Product
                </th>
                <th scope="col" className="px-2.5 py-2.5 text-right">
                  Stock
                </th>
                <th scope="col" className="py-2.5 pl-2.5 pr-4 text-right">
                  Action
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {products.map((product) => (
                <tr
                  key={product.id}
                  className="group transition-colors duration-150 hover:bg-slate-50/80"
                >
                  <td className="sticky left-0 z-10 bg-white py-2.5 pl-4 pr-2.5 group-hover:bg-slate-50">
                    <Link
                      href={`/admin/products/${product.id}/edit`}
                      className="font-medium text-slate-900 hover:text-slate-700 hover:underline"
                    >
                      {product.name}
                    </Link>
                    <p className="text-xs text-slate-500">{product.category}</p>
                  </td>
                  <td className="whitespace-nowrap px-2.5 py-2.5 text-right">
                    {product.stock <= 0 ? (
                      <Badge
                        variant="danger"
                        size="sm"
                        className="tabular-nums"
                      >
                        0 left
                      </Badge>
                    ) : (
                      <Badge
                        variant="warning"
                        size="sm"
                        className="tabular-nums"
                      >
                        {product.stock} left
                      </Badge>
                    )}
                  </td>
                  <td className="whitespace-nowrap py-2.5 pl-2.5 pr-4 text-right">
                    <Link
                      href={`/admin/products/${product.id}/edit`}
                      aria-label={`Restock ${product.name}`}
                      className="inline-flex items-center gap-1 text-xs font-medium text-slate-700 transition-colors duration-150 hover:text-slate-900 hover:underline"
                    >
                      <span>Restock</span>
                      <ArrowRight className="h-3 w-3" aria-hidden="true" />
                    </Link>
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
