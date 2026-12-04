import type { PipelineStage } from 'mongoose';
import { APP_TIMEZONE } from '@/lib/config';
import { getRevenueDateRanges, resolveTimeZone } from '@/lib/date-ranges';
import { connectToDatabase } from '@/lib/mongodb';
import { serializeOrder } from '@/lib/services/order.service';
import { serializeProduct } from '@/lib/services/product.service';
import { Order, Product, RevenueEntry, User } from '@/models';
import type { OrderStatus, SerializedOrder, SerializedProduct } from '@/types';

export interface RevenueStats {
  today: number;
  yesterday: number;
  thisWeek: number;
  lastWeek: number;
  timeZone: string;
}

export interface OrderAndOverviewStats {
  totalOrders: number;
  pendingOrders: number;
  inProgressOrders: number;
  deliveredOrders: number;
  cancelledOrRejectedOrders: number;
  returnRequestedOrders: number;
  lowStockProducts: SerializedProduct[];
  recentOrders: SerializedOrder[];
  totalProducts: number;
  totalCustomers: number;
}

export interface AdminDashboardStats extends OrderAndOverviewStats {
  revenue: RevenueStats;
}

interface StatusCountRow {
  _id: OrderStatus;
  count: number;
}

interface FacetSumRow {
  total: number;
}

interface RevenueFacetAggregateResult {
  today: FacetSumRow[];
  yesterday: FacetSumRow[];
  thisWeek: FacetSumRow[];
  lastWeek: FacetSumRow[];
}

function buildRevenueFacetStages(
  start: Date,
  end: Date,
  endInclusive: boolean
): PipelineStage.FacetPipelineStage[] {
  return [
    {
      $match: {
        createdAt: endInclusive
          ? { $gte: start, $lte: end }
          : { $gte: start, $lt: end },
      },
    },
    {
      $group: {
        _id: null,
        total: { $sum: '$amount' },
      },
    },
  ];
}

function readFacetTotal(rows: FacetSumRow[] | undefined): number {
  const total = rows?.[0]?.total;
  return typeof total === 'number' && Number.isFinite(total) ? total : 0;
}

/**
 * Aggregates RevenueEntry SALE (+) and REFUND (-) amounts across Today,
 * Yesterday, This Week (Monday start), and Last Week in a single MongoDB $facet query.
 */
export async function getRevenueStats(
  now: Date = new Date(),
  timeZone: string = APP_TIMEZONE
): Promise<RevenueStats> {
  const resolvedTimeZone = resolveTimeZone(timeZone);
  const ranges = getRevenueDateRanges(now, resolvedTimeZone);

  const minStart = new Date(
    Math.min(
      ranges.today.start.getTime(),
      ranges.yesterday.start.getTime(),
      ranges.thisWeek.start.getTime(),
      ranges.lastWeek.start.getTime()
    )
  );
  const maxEnd = new Date(
    Math.max(
      ranges.today.end.getTime(),
      ranges.yesterday.end.getTime(),
      ranges.thisWeek.end.getTime(),
      ranges.lastWeek.end.getTime()
    )
  );

  await connectToDatabase();

  const [facetResult] =
    await RevenueEntry.aggregate<RevenueFacetAggregateResult>([
      {
        $match: {
          createdAt: { $gte: minStart, $lte: maxEnd },
        },
      },
      {
        $facet: {
          today: buildRevenueFacetStages(
            ranges.today.start,
            ranges.today.end,
            true
          ),
          yesterday: buildRevenueFacetStages(
            ranges.yesterday.start,
            ranges.yesterday.end,
            false
          ),
          thisWeek: buildRevenueFacetStages(
            ranges.thisWeek.start,
            ranges.thisWeek.end,
            true
          ),
          lastWeek: buildRevenueFacetStages(
            ranges.lastWeek.start,
            ranges.lastWeek.end,
            false
          ),
        },
      },
    ]);

  return {
    today: readFacetTotal(facetResult?.today),
    yesterday: readFacetTotal(facetResult?.yesterday),
    thisWeek: readFacetTotal(facetResult?.thisWeek),
    lastWeek: readFacetTotal(facetResult?.lastWeek),
    timeZone: resolvedTimeZone,
  };
}

/**
 * Aggregates admin dashboard order counts, low-stock items, recent orders,
 * active product count, and customer count without loading collections into memory.
 */
export async function getOrderAndOverviewStats(): Promise<OrderAndOverviewStats> {
  await connectToDatabase();

  const [
    statusCountRows,
    lowStockDocs,
    recentOrderDocs,
    totalProducts,
    totalCustomers,
  ] = await Promise.all([
    Order.aggregate<StatusCountRow>([
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 },
        },
      },
    ]),
    Product.find({ isActive: true, stock: { $lte: 5 } })
      .sort({ stock: 1, name: 1 })
      .limit(10)
      .lean(),
    Order.find({})
      .sort({ createdAt: -1, _id: -1 })
      .limit(8)
      .populate('user', 'name email')
      .populate('statusHistory.changedBy', 'name')
      .lean(),
    Product.countDocuments({ isActive: true }),
    User.countDocuments({ role: 'USER' }),
  ]);

  const countsByStatus = new Map<OrderStatus, number>();
  let totalOrders = 0;

  for (const row of statusCountRows) {
    countsByStatus.set(row._id, row.count);
    totalOrders += row.count;
  }

  const pendingOrders = countsByStatus.get('PENDING') ?? 0;
  const inProgressOrders =
    (countsByStatus.get('CONFIRMED') ?? 0) +
    (countsByStatus.get('SHIPPED') ?? 0);
  const deliveredOrders = countsByStatus.get('DELIVERED') ?? 0;
  const cancelledOrRejectedOrders =
    (countsByStatus.get('CANCELLED') ?? 0) +
    (countsByStatus.get('REJECTED') ?? 0);
  const returnRequestedOrders = countsByStatus.get('RETURN_REQUESTED') ?? 0;

  return {
    totalOrders,
    pendingOrders,
    inProgressOrders,
    deliveredOrders,
    cancelledOrRejectedOrders,
    returnRequestedOrders,
    lowStockProducts: lowStockDocs.map(serializeProduct),
    recentOrders: recentOrderDocs.map(serializeOrder),
    totalProducts,
    totalCustomers,
  };
}

/**
 * Combines order/overview statistics and revenue ledger aggregations for the admin API.
 */
export async function getAdminDashboardStats(): Promise<AdminDashboardStats> {
  const [overview, revenue] = await Promise.all([
    getOrderAndOverviewStats(),
    getRevenueStats(),
  ]);

  return {
    ...overview,
    revenue,
  };
}
