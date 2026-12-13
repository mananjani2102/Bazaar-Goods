import { randomInt } from 'node:crypto';
import mongoose, { type QueryFilter, type Types } from 'mongoose';
import { APP_TIMEZONE, calculateShippingFee } from '@/lib/config';
import {
  BadRequestError,
  ConflictError,
  NotFoundError,
  UnauthorizedError,
  isValidObjectId,
} from '@/lib/errors';
import { connectToDatabase } from '@/lib/mongodb';
import {
  requiresReasonForTransition,
  shouldRestoreStockOnTransition,
  validateTransition,
} from '@/lib/order-status';
import { formatZodFieldErrors } from '@/lib/validations/auth';
import {
  shippingAddressSchema,
  type ShippingAddressInput,
} from '@/lib/validations/order';
import { orderQuerySchema } from '@/lib/validations/query';
import { Cart, Order, Product, RevenueEntry, User, type IOrder } from '@/models';
import type {
  OrderStatus,
  PaymentMethod,
  RevenueEntryType,
  SerializedOrder,
  SerializedOrderUser,
  ShippingAddress,
  UserRole,
} from '@/types';

export type UserOrderFilter =
  | 'all'
  | 'active'
  | 'delivered'
  | 'cancelled'
  | 'returns';

export interface PaginatedOrdersResult {
  items: SerializedOrder[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface RecentAccountOrderPreview {
  id: string;
  orderNumber: string;
  primaryItemName: string;
  extraItemCount: number;
  totalItems: number;
  total: number;
  status: OrderStatus;
  createdAt: string;
}

export interface UserAccountOrderSummary {
  totalOrders: number;
  activeOrders: number;
  recentOrders: RecentAccountOrderPreview[];
}

export interface OrderActor {
  id: string;
  role: UserRole;
}

export interface OrderLeanRecord {
  _id: Types.ObjectId | string;
  orderNumber: string;
  user: unknown;
  items: Array<{
    product: Types.ObjectId | string;
    name: string;
    image: string;
    price: number;
    variant: string;
    quantity: number;
  }>;
  shippingAddress: ShippingAddress;
  subtotal: number;
  shippingFee: number;
  total: number;
  paymentMethod: PaymentMethod;
  status: OrderStatus;
  statusHistory: Array<{
    status: OrderStatus;
    changedBy: unknown;
    role: UserRole;
    note?: string;
    changedAt: Date | string;
  }>;
  deliveredAt?: Date | string;
  createdAt: Date | string;
  updatedAt: Date | string;
}

const USER_ORDER_FILTER_MAP: Record<UserOrderFilter, QueryFilter<IOrder>> = {
  all: {},
  active: { status: { $in: ['PENDING', 'CONFIRMED', 'SHIPPED'] } },
  delivered: { status: 'DELIVERED' },
  cancelled: { status: { $in: ['CANCELLED', 'REJECTED'] } },
  returns: {
    status: { $in: ['RETURN_REQUESTED', 'RETURNED', 'RETURN_REJECTED'] },
  },
};

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function toIsoString(value: Date | string): string {
  return value instanceof Date ? value.toISOString() : String(value);
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function extractObjectIdString(value: unknown): string | null {
  if (typeof value === 'string') {
    return value;
  }
  if (isRecord(value) && '_id' in value && value._id !== undefined) {
    return String(value._id);
  }
  if (
    value !== null &&
    value !== undefined &&
    typeof (value as { toString?: () => string }).toString === 'function'
  ) {
    const str = String(value);
    return isValidObjectId(str) ? str : null;
  }
  return null;
}

function serializeOrderUser(rawUser: unknown): string | SerializedOrderUser {
  if (
    isRecord(rawUser) &&
    '_id' in rawUser &&
    typeof rawUser.name === 'string' &&
    typeof rawUser.email === 'string'
  ) {
    return {
      id: String(rawUser._id),
      name: rawUser.name,
      email: rawUser.email,
    };
  }

  return extractObjectIdString(rawUser) ?? '';
}

function serializeChangedBy(rawChangedBy: unknown): string {
  if (isRecord(rawChangedBy)) {
    if (typeof rawChangedBy.name === 'string' && rawChangedBy.name.trim()) {
      return rawChangedBy.name.trim();
    }
    if ('_id' in rawChangedBy && rawChangedBy._id !== undefined) {
      return String(rawChangedBy._id);
    }
  }

  return extractObjectIdString(rawChangedBy) ?? 'Unknown user';
}

/**
 * Converts a lean Mongoose order document into a plain JSON-safe DTO.
 */
export function serializeOrder(doc: OrderLeanRecord): SerializedOrder {
  return {
    id: String(doc._id),
    orderNumber: doc.orderNumber,
    user: serializeOrderUser(doc.user),
    items: (doc.items ?? []).map((item) => ({
      product: String(item.product),
      name: item.name,
      image: item.image ?? '',
      price: item.price,
      variant: item.variant ?? '',
      quantity: item.quantity,
    })),
    shippingAddress: {
      fullName: doc.shippingAddress.fullName,
      phone: doc.shippingAddress.phone,
      addressLine: doc.shippingAddress.addressLine,
      city: doc.shippingAddress.city,
      state: doc.shippingAddress.state,
      pincode: doc.shippingAddress.pincode,
    },
    subtotal: doc.subtotal,
    shippingFee: doc.shippingFee,
    total: doc.total,
    paymentMethod: doc.paymentMethod,
    status: doc.status,
    statusHistory: (doc.statusHistory ?? []).map((entry) => ({
      status: entry.status,
      changedBy: serializeChangedBy(entry.changedBy),
      role: entry.role,
      ...(entry.note ? { note: entry.note } : {}),
      changedAt: toIsoString(entry.changedAt),
    })),
    ...(doc.deliveredAt ? { deliveredAt: toIsoString(doc.deliveredAt) } : {}),
    createdAt: toIsoString(doc.createdAt),
    updatedAt: toIsoString(doc.updatedAt),
  };
}

function isUserOrderFilter(value: string): value is UserOrderFilter {
  return (
    value === 'all' ||
    value === 'active' ||
    value === 'delivered' ||
    value === 'cancelled' ||
    value === 'returns'
  );
}

/**
 * Lists orders owned by a specific user with optional status group filtering and pagination.
 */
export async function listUserOrders(
  userId: string,
  filter: UserOrderFilter = 'all',
  page = 1,
  limit = 12
): Promise<PaginatedOrdersResult> {
  if (!isValidObjectId(userId)) {
    throw BadRequestError('Invalid user identifier.');
  }

  const parsedQuery = orderQuerySchema.safeParse({
    status: filter,
    page,
    limit,
  });

  if (!parsedQuery.success) {
    throw BadRequestError(
      'Invalid order query parameters.',
      formatZodFieldErrors(parsedQuery.error)
    );
  }

  const safeFilter = isUserOrderFilter(filter) ? filter : 'all';
  const safePage = parsedQuery.data.page;
  const safeLimit = parsedQuery.data.limit;
  const skip = (safePage - 1) * safeLimit;

  const mongoQuery: QueryFilter<IOrder> = {
    user: userId,
    ...USER_ORDER_FILTER_MAP[safeFilter],
  };

  await connectToDatabase();

  const [docs, total] = await Promise.all([
    Order.find(mongoQuery)
      .sort({ createdAt: -1, _id: -1 })
      .skip(skip)
      .limit(safeLimit)
      .populate('user', 'name email')
      .populate('statusHistory.changedBy', 'name')
      .lean(),
    Order.countDocuments(mongoQuery),
  ]);

  return {
    items: docs.map(serializeOrder),
    total,
    page: safePage,
    limit: safeLimit,
    totalPages: Math.ceil(total / safeLimit),
  };
}

/**
 * Fetches lightweight order counts and up to two most recent orders for the account overview.
 */
export async function getUserAccountOrderSummary(
  userId: string,
  recentLimit = 2
): Promise<UserAccountOrderSummary> {
  if (!isValidObjectId(userId)) {
    throw BadRequestError('Invalid user identifier.');
  }

  const safeLimit =
    Number.isInteger(recentLimit) && recentLimit > 0
      ? Math.min(recentLimit, 5)
      : 2;

  await connectToDatabase();

  const [totalOrders, activeOrders, recentDocs] = await Promise.all([
    Order.countDocuments({ user: userId }),
    Order.countDocuments({
      user: userId,
      ...USER_ORDER_FILTER_MAP.active,
    }),
    Order.find({ user: userId })
      .sort({ createdAt: -1, _id: -1 })
      .limit(safeLimit)
      .select('orderNumber items total status createdAt')
      .lean(),
  ]);

  const recentOrders: RecentAccountOrderPreview[] = recentDocs.map((doc) => {
    const items = Array.isArray(doc.items) ? doc.items : [];
    const firstItemName = items[0]?.name?.trim() || doc.orderNumber;
    const totalItems = items.reduce(
      (sum, item) => sum + (Number(item.quantity) || 0),
      0
    );

    return {
      id: String(doc._id),
      orderNumber: doc.orderNumber,
      primaryItemName: firstItemName,
      extraItemCount: Math.max(0, items.length - 1),
      totalItems,
      total: doc.total,
      status: doc.status,
      createdAt: toIsoString(doc.createdAt),
    };
  });

  return {
    totalOrders,
    activeOrders,
    recentOrders,
  };
}

/**
 * Lists all orders for admins with status filtering, orderNumber/customer email search, and pagination.
 */
export async function listAdminOrders(
  query: {
    status?: string;
    search?: string;
    page?: number;
    limit?: number;
  } = {}
): Promise<PaginatedOrdersResult> {
  const parsed = orderQuerySchema.safeParse(query);
  if (!parsed.success) {
    throw BadRequestError(
      'Invalid order query parameters.',
      formatZodFieldErrors(parsed.error)
    );
  }

  const { status, search, page, limit } = parsed.data;
  const mongoQuery: QueryFilter<IOrder> = {};

  if (status && status !== 'all') {
    if (isUserOrderFilter(status)) {
      Object.assign(mongoQuery, USER_ORDER_FILTER_MAP[status]);
    } else {
      mongoQuery.status = status;
    }
  }

  await connectToDatabase();

  if (search) {
    const searchRegex = new RegExp(escapeRegex(search), 'i');
    const matchingUsers = await User.find({ email: searchRegex })
      .select('_id')
      .lean();

    const orClauses: QueryFilter<IOrder>[] = [{ orderNumber: searchRegex }];
    if (matchingUsers.length > 0) {
      orClauses.push({
        user: { $in: matchingUsers.map((user) => user._id) },
      });
    }
    mongoQuery.$or = orClauses;
  }

  const skip = (page - 1) * limit;

  const [docs, total] = await Promise.all([
    Order.find(mongoQuery)
      .sort({ createdAt: -1, _id: -1 })
      .skip(skip)
      .limit(limit)
      .populate('user', 'name email')
      .populate('statusHistory.changedBy', 'name')
      .lean(),
    Order.countDocuments(mongoQuery),
  ]);

  return {
    items: docs.map(serializeOrder),
    total,
    page,
    limit,
    totalPages: Math.ceil(total / limit),
  };
}

export interface OrderRevenueEntrySummary {
  id: string;
  type: RevenueEntryType;
  amount: number;
  createdAt: string;
}

/**
 * Fetches recorded revenue ledger entries (SALE / REFUND) for a single order.
 */
export async function getOrderRevenueEntries(
  orderId: string
): Promise<OrderRevenueEntrySummary[]> {
  if (!isValidObjectId(orderId)) {
    return [];
  }

  await connectToDatabase();

  const docs = await RevenueEntry.find({ order: orderId })
    .sort({ createdAt: 1, _id: 1 })
    .select('type amount createdAt')
    .lean();

  return docs.map((doc) => ({
    id: String(doc._id),
    type: doc.type,
    amount: doc.amount,
    createdAt: toIsoString(doc.createdAt),
  }));
}

/**
 * Fetches a single order by ID, enforcing owner-only access for non-admin users.
 * Throws NotFoundError when missing or owned by another user so order IDs cannot be probed.
 */
export async function getOrderByIdForActor(
  orderId: string,
  actor: OrderActor
): Promise<SerializedOrder> {
  if (!isValidObjectId(orderId)) {
    throw NotFoundError('Order not found.');
  }

  if (!isValidObjectId(actor.id)) {
    throw UnauthorizedError('Invalid user session.');
  }

  await connectToDatabase();

  const order = await Order.findById(orderId)
    .populate('user', 'name email')
    .populate('statusHistory.changedBy', 'name')
    .lean();

  if (!order) {
    throw NotFoundError('Order not found.');
  }

  if (actor.role !== 'ADMIN') {
    const ownerId = extractObjectIdString(order.user);
    if (!ownerId || ownerId !== actor.id) {
      throw NotFoundError('Order not found.');
    }
  }

  return serializeOrder(order);
}

const ORDER_NUMBER_SUFFIX_CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
const ORDER_CREATE_MAX_ATTEMPTS = 5;

function formatDateStampInTimezone(date: Date, timeZone: string): string {
  try {
    const parts = new Intl.DateTimeFormat('en-US', {
      timeZone,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).formatToParts(date);

    const year = parts.find((part) => part.type === 'year')?.value;
    const month = parts.find((part) => part.type === 'month')?.value;
    const day = parts.find((part) => part.type === 'day')?.value;

    if (year && month && day) {
      return `${year}${month}${day}`;
    }
  } catch {
    // Fallback to UTC ISO date if timezone configuration is invalid.
  }

  return date.toISOString().slice(0, 10).replace(/-/g, '');
}

function generateOrderNumber(): string {
  const dateStamp = formatDateStampInTimezone(new Date(), APP_TIMEZONE);
  let suffix = '';
  for (let index = 0; index < 6; index += 1) {
    suffix +=
      ORDER_NUMBER_SUFFIX_CHARS[
        randomInt(0, ORDER_NUMBER_SUFFIX_CHARS.length)
      ];
  }
  return `ORD-${dateStamp}-${suffix}`;
}

function isMongoDuplicateKeyError(
  error: unknown,
  requiredKey?: string
): boolean {
  if (!error || typeof error !== 'object') {
    return false;
  }

  const code = 'code' in error ? (error as { code?: unknown }).code : undefined;
  if (code !== 11000) {
    return false;
  }

  if (requiredKey) {
    const keyPattern =
      'keyPattern' in error
        ? (error as { keyPattern?: Record<string, unknown> }).keyPattern
        : undefined;

    if (keyPattern && !(requiredKey in keyPattern)) {
      return false;
    }
  }

  return true;
}

function isOrderNumberDuplicateError(error: unknown): boolean {
  return isMongoDuplicateKeyError(error, 'orderNumber');
}

async function adjustProductStock(
  items: ReadonlyArray<{ productId: Types.ObjectId | string; quantity: number }>,
  sign: 1 | -1
): Promise<void> {
  if (items.length === 0) {
    return;
  }

  await Promise.allSettled(
    items.map((entry) =>
      Product.updateOne(
        { _id: entry.productId },
        { $inc: { stock: sign * entry.quantity } }
      )
    )
  );
}

async function rollbackDecrementedStock(
  items: Array<{ productId: Types.ObjectId; quantity: number }>
): Promise<void> {
  await adjustProductStock(items, 1);
}

/**
 * Places a Cash on Delivery order using the user's persisted MongoDB cart,
 * live product prices, atomic conditional stock decrements, and explicit
 * compensating stock rollback on failure.
 */
export async function placeOrder(
  user: { id: string; role: 'USER' | 'ADMIN' },
  shippingAddress: ShippingAddressInput
): Promise<SerializedOrder> {
  if (!isValidObjectId(user.id)) {
    throw UnauthorizedError('Invalid user session.');
  }

  const parsedAddress = shippingAddressSchema.safeParse(shippingAddress);
  if (!parsedAddress.success) {
    throw BadRequestError(
      'Please fix the highlighted shipping address fields.',
      formatZodFieldErrors(parsedAddress.error)
    );
  }

  await connectToDatabase();

  const userObjectId = new mongoose.Types.ObjectId(user.id);
  const cart = await Cart.findOne({ user: userObjectId }).lean();
  if (!cart || !Array.isArray(cart.items) || cart.items.length === 0) {
    throw BadRequestError('Your cart is empty');
  }

  const combinedItems = new Map<
    string,
    { productId: string; variant: string; quantity: number }
  >();

  for (const rawItem of cart.items) {
    const productId = String(rawItem.product);
    const variant =
      typeof rawItem.variant === 'string' ? rawItem.variant.trim() : '';
    const quantity = rawItem.quantity;

    if (
      !isValidObjectId(productId) ||
      !Number.isInteger(quantity) ||
      quantity < 1
    ) {
      throw BadRequestError(
        'Your cart contains an invalid item. Please review your cart.'
      );
    }

    const key = `${productId}::${variant}`;
    const existing = combinedItems.get(key);
    if (existing) {
      existing.quantity += quantity;
    } else {
      combinedItems.set(key, { productId, variant, quantity });
    }
  }

  const normalizedItems = Array.from(combinedItems.values());
  const uniqueProductIds = Array.from(
    new Set(normalizedItems.map((item) => item.productId))
  ).map((id) => new mongoose.Types.ObjectId(id));

  const products = await Product.find({
    _id: { $in: uniqueProductIds },
  }).lean();

  const productById = new Map(
    products.map((product) => [String(product._id), product])
  );

  const requestedTotalsByProduct = new Map<string, number>();
  for (const item of normalizedItems) {
    requestedTotalsByProduct.set(
      item.productId,
      (requestedTotalsByProduct.get(item.productId) ?? 0) + item.quantity
    );
  }

  for (const item of normalizedItems) {
    const product = productById.get(item.productId);
    if (!product) {
      throw ConflictError(
        'A product in your cart is no longer available. Please review your cart.'
      );
    }

    if (!product.isActive) {
      throw ConflictError(
        `"${product.name}" is no longer available for purchase.`
      );
    }

    const totalRequested =
      requestedTotalsByProduct.get(item.productId) ?? item.quantity;

    if (product.stock <= 0) {
      throw ConflictError(
        `"${product.name}" is currently out of stock (0 available).`
      );
    }

    if (product.stock < totalRequested) {
      throw ConflictError(
        `Insufficient stock for "${product.name}". Only ${product.stock} available.`
      );
    }
  }

  const orderItems = normalizedItems.map((item) => {
    const product = productById.get(item.productId)!;
    return {
      product: product._id,
      name: product.name,
      image: Array.isArray(product.images) ? (product.images[0] ?? '') : '',
      price: product.price,
      variant: item.variant,
      quantity: item.quantity,
    };
  });

  const subtotal = orderItems.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );
  const shippingFee = calculateShippingFee(subtotal);
  const total = subtotal + shippingFee;

  const decrementedItems: Array<{
    productId: Types.ObjectId;
    quantity: number;
  }> = [];

  let createdOrderDoc: OrderLeanRecord | null = null;

  try {
    for (const item of orderItems) {
      const updatedProduct = await Product.findOneAndUpdate(
        {
          _id: item.product,
          isActive: true,
          stock: { $gte: item.quantity },
        },
        { $inc: { stock: -item.quantity } },
        { returnDocument: 'after' }
      );

      if (!updatedProduct) {
        const latestProduct = await Product.findById(item.product)
          .select('name stock isActive')
          .lean();

        if (!latestProduct || !latestProduct.isActive) {
          throw ConflictError(
            `"${item.name}" is no longer available for purchase.`
          );
        }

        throw ConflictError(
          `Insufficient stock for "${latestProduct.name}". Only ${Math.max(0, latestProduct.stock)} available.`
        );
      }

      decrementedItems.push({
        productId: item.product,
        quantity: item.quantity,
      });
    }

    const placedAt = new Date();

    for (let attempt = 0; attempt < ORDER_CREATE_MAX_ATTEMPTS; attempt += 1) {
      try {
        const orderNumber = generateOrderNumber();
        const created = await Order.create({
          orderNumber,
          user: userObjectId,
          items: orderItems,
          shippingAddress: parsedAddress.data,
          subtotal,
          shippingFee,
          total,
          paymentMethod: 'COD',
          status: 'PENDING',
          statusHistory: [
            {
              status: 'PENDING',
              changedBy: userObjectId,
              role: user.role,
              note: 'Order placed',
              changedAt: placedAt,
            },
          ],
        });

        createdOrderDoc = created.toObject();
        break;
      } catch (error) {
        if (
          isOrderNumberDuplicateError(error) &&
          attempt < ORDER_CREATE_MAX_ATTEMPTS - 1
        ) {
          continue;
        }
        throw error;
      }
    }

    if (!createdOrderDoc) {
      throw new Error('Failed to create order.');
    }
  } catch (error) {
    await rollbackDecrementedStock(decrementedItems);
    throw error;
  }

  await Cart.findOneAndUpdate(
    { user: userObjectId },
    { $set: { items: [] } }
  );

  return serializeOrder(createdOrderDoc);
}

export interface TransitionOrderStatusInput {
  orderId: string;
  targetStatus: OrderStatus;
  actor: OrderActor;
  reason?: string;
}

export interface OrderRevalidationTargets {
  paths: string[];
  productIds: string[];
}

/**
 * Returns the route paths and product IDs affected when an order is created or transitions status.
 */
export function getOrderRevalidationTargets(
  orderId: string,
  items: ReadonlyArray<{ product: string }>
): OrderRevalidationTargets {
  const productIds: string[] = [];
  const seenProducts = new Set<string>();

  for (const item of items) {
    if (isValidObjectId(item.product) && !seenProducts.has(item.product)) {
      seenProducts.add(item.product);
      productIds.push(item.product);
    }
  }

  const paths = [
    '/orders',
    `/orders/${orderId}`,
    `/orders/${orderId}/success`,
    '/admin',
    '/admin/orders',
    `/admin/orders/${orderId}`,
    '/products',
    '/',
    '/categories',
    ...productIds.map((productId) => `/products/${productId}`),
  ];

  return { paths, productIds };
}

async function rollbackOrderStatusUpdate(
  existingOrder: Pick<
    OrderLeanRecord,
    '_id' | 'status' | 'statusHistory' | 'deliveredAt'
  >,
  targetStatus: OrderStatus
): Promise<void> {
  const rollbackSet: Record<string, unknown> = {
    status: existingOrder.status,
    statusHistory: existingOrder.statusHistory,
  };
  const rollbackUnset: Record<string, 1> = {};

  if (targetStatus === 'DELIVERED') {
    if (existingOrder.deliveredAt) {
      rollbackSet.deliveredAt = existingOrder.deliveredAt;
    } else {
      rollbackUnset.deliveredAt = 1;
    }
  }

  try {
    await Order.updateOne(
      { _id: existingOrder._id, status: targetStatus },
      {
        $set: rollbackSet,
        ...(Object.keys(rollbackUnset).length > 0
          ? { $unset: rollbackUnset }
          : {}),
      }
    );
  } catch {
    // Best-effort compensating rollback; preserve original failure.
  }
}

async function recordOrderRevenueEntry(
  orderId: Types.ObjectId | string,
  total: number,
  targetStatus: OrderStatus,
  createdAt: Date
): Promise<{ createdEntryId: Types.ObjectId | null }> {
  const entryType: RevenueEntryType | null =
    targetStatus === 'DELIVERED'
      ? 'SALE'
      : targetStatus === 'RETURNED'
        ? 'REFUND'
        : null;

  if (!entryType) {
    return { createdEntryId: null };
  }

  const absTotal = Math.abs(total);
  const amount =
    entryType === 'SALE' ? absTotal : absTotal === 0 ? 0 : -absTotal;

  try {
    const entry = await RevenueEntry.create({
      order: orderId,
      type: entryType,
      amount,
      createdAt,
    });
    return { createdEntryId: entry._id };
  } catch (error) {
    if (isMongoDuplicateKeyError(error)) {
      return { createdEntryId: null };
    }
    throw error;
  }
}

/**
 * Atomically transitions an order status using the shared state machine, enforces
 * ownership and reason rules, guards against concurrent updates, records revenue ledger
 * entries on DELIVERED/RETURNED, and restores product stock when required.
 */
export async function transitionOrderStatus({
  orderId,
  targetStatus,
  actor,
  reason,
}: TransitionOrderStatusInput): Promise<SerializedOrder> {
  if (!isValidObjectId(actor.id)) {
    throw UnauthorizedError('Invalid user session.');
  }

  if (!isValidObjectId(orderId)) {
    throw NotFoundError('Order not found.');
  }

  await connectToDatabase();

  const existingOrder = await Order.findById(orderId).lean();
  if (!existingOrder) {
    throw NotFoundError('Order not found.');
  }

  if (actor.role !== 'ADMIN') {
    const ownerId = extractObjectIdString(existingOrder.user);
    if (!ownerId || ownerId !== actor.id) {
      throw NotFoundError('Order not found.');
    }
  }

  const transitionCheck = validateTransition(
    existingOrder.status,
    targetStatus,
    actor.role,
    existingOrder.deliveredAt
  );
  if (!transitionCheck.allowed) {
    throw ConflictError(transitionCheck.reason);
  }

  const trimmedReason = typeof reason === 'string' ? reason.trim() : '';
  if (requiresReasonForTransition(targetStatus) && trimmedReason.length < 5) {
    throw BadRequestError('Please provide a reason (at least 5 characters)', {
      reason: ['Please provide a reason (at least 5 characters)'],
    });
  }

  if (trimmedReason.length > 500) {
    throw BadRequestError('Reason must be at most 500 characters.', {
      reason: ['Reason must be at most 500 characters.'],
    });
  }

  const now = new Date();
  const actorObjectId = new mongoose.Types.ObjectId(actor.id);

  const updatedOrder = await Order.findOneAndUpdate(
    { _id: existingOrder._id, status: existingOrder.status },
    {
      $set: {
        status: targetStatus,
        ...(targetStatus === 'DELIVERED' ? { deliveredAt: now } : {}),
      },
      $push: {
        statusHistory: {
          status: targetStatus,
          changedBy: actorObjectId,
          role: actor.role,
          ...(trimmedReason ? { note: trimmedReason } : {}),
          changedAt: now,
        },
      },
    },
    { returnDocument: 'after' }
  )
    .populate('user', 'name email')
    .populate('statusHistory.changedBy', 'name')
    .lean();

  if (!updatedOrder) {
    throw ConflictError(
      'Order status changed concurrently. Refresh and try again.'
    );
  }

  let createdRevenueEntryId: Types.ObjectId | null = null;
  try {
    const ledgerResult = await recordOrderRevenueEntry(
      updatedOrder._id,
      updatedOrder.total,
      targetStatus,
      now
    );
    createdRevenueEntryId = ledgerResult.createdEntryId;
  } catch (error) {
    await rollbackOrderStatusUpdate(existingOrder, targetStatus);
    throw error;
  }

  if (shouldRestoreStockOnTransition(targetStatus)) {
    const restoreByProduct = new Map<string, number>();
    for (const item of existingOrder.items) {
      const productId = String(item.product);
      if (!isValidObjectId(productId) || item.quantity <= 0) {
        continue;
      }
      restoreByProduct.set(
        productId,
        (restoreByProduct.get(productId) ?? 0) + item.quantity
      );
    }

    if (restoreByProduct.size > 0) {
      const restoredEntries: Array<{ productId: string; quantity: number }> = [];
      const results = await Promise.allSettled(
        Array.from(restoreByProduct.entries()).map(
          async ([productId, quantity]) => {
            await Product.updateOne(
              { _id: productId },
              { $inc: { stock: quantity } }
            );
            restoredEntries.push({ productId, quantity });
          }
        )
      );

      const failedResult = results.find(
        (result): result is PromiseRejectedResult =>
          result.status === 'rejected'
      );

      if (failedResult) {
        await adjustProductStock(restoredEntries, -1);
        if (createdRevenueEntryId) {
          await RevenueEntry.deleteOne({ _id: createdRevenueEntryId }).catch(
            () => undefined
          );
        }
        await rollbackOrderStatusUpdate(existingOrder, targetStatus);
        throw failedResult.reason;
      }
    }
  }

  return serializeOrder(updatedOrder);
}
