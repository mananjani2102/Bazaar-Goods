import mongoose from 'mongoose';
import { calculateShippingFee } from '@/lib/config';
import { BadRequestError, isValidObjectId } from '@/lib/errors';
import { connectToDatabase } from '@/lib/mongodb';
import { formatZodFieldErrors } from '@/lib/validations/auth';
import { cartSyncSchema, type CartItemInput } from '@/lib/validations/cart';
import { Cart, Product } from '@/models';
import type { CartItemDTO } from '@/types';

export interface RawCartItemInput {
  productId: string;
  variant?: string;
  quantity: number;
}

export interface SanitizedCartItemsResult {
  items: CartItemDTO[];
  warnings: string[];
  changed: boolean;
}

export interface ServerCartResult {
  items: CartItemDTO[];
  subtotal: number;
  shippingFee: number;
  total: number;
  warnings: string[];
}

function normalizeVariant(variant?: string): string {
  return typeof variant === 'string' ? variant.trim() : '';
}

function buildCartItemKey(productId: string, variant: string): string {
  return `${productId}::${variant}`;
}

function combineRawItems(rawItems: RawCartItemInput[]): {
  combined: Array<{ productId: string; variant: string; quantity: number }>;
  hadStructuralChanges: boolean;
  warnings: string[];
} {
  const mergedMap = new Map<
    string,
    { productId: string; variant: string; quantity: number }
  >();
  let hadStructuralChanges = false;
  const warnings: string[] = [];
  let droppedInvalid = false;

  for (const rawItem of rawItems) {
    const productId =
      typeof rawItem.productId === 'string' ? rawItem.productId.trim() : '';
    const variant = normalizeVariant(rawItem.variant);
    const quantity = Number.isInteger(rawItem.quantity) ? rawItem.quantity : 0;

    if (!isValidObjectId(productId) || quantity < 1) {
      hadStructuralChanges = true;
      droppedInvalid = true;
      continue;
    }

    const key = buildCartItemKey(productId, variant);
    const existing = mergedMap.get(key);
    if (existing) {
      existing.quantity += quantity;
      hadStructuralChanges = true;
    } else {
      mergedMap.set(key, { productId, variant, quantity });
    }
  }

  if (droppedInvalid) {
    warnings.push('Removed invalid items from your cart.');
  }

  return {
    combined: Array.from(mergedMap.values()),
    hadStructuralChanges,
    warnings,
  };
}

function toDbCartItems(items: CartItemDTO[]) {
  return items.map((item) => ({
    product: new mongoose.Types.ObjectId(item.productId),
    variant: item.variant,
    quantity: item.quantity,
  }));
}

function buildServerCartResult(
  items: CartItemDTO[],
  warnings: string[]
): ServerCartResult {
  const subtotal = items.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );
  const shippingFee = calculateShippingFee(subtotal);

  return {
    items,
    subtotal,
    shippingFee,
    total: subtotal + shippingFee,
    warnings,
  };
}

/**
 * Fetches referenced products in one query, drops missing/inactive/out-of-stock items,
 * and clamps quantities to live available stock.
 */
export async function hydrateAndSanitizeCartItems(
  rawItems: RawCartItemInput[]
): Promise<SanitizedCartItemsResult> {
  if (!Array.isArray(rawItems) || rawItems.length === 0) {
    return { items: [], warnings: [], changed: false };
  }

  const { combined, hadStructuralChanges, warnings } =
    combineRawItems(rawItems);
  let changed = hadStructuralChanges;

  if (combined.length === 0) {
    return { items: [], warnings, changed };
  }

  await connectToDatabase();

  const uniqueProductIds = Array.from(
    new Set(combined.map((item) => item.productId))
  ).map((id) => new mongoose.Types.ObjectId(id));

  const products = await Product.find({ _id: { $in: uniqueProductIds } })
    .select('_id name price stock images isActive')
    .lean();

  const productById = new Map(
    products.map((product) => [product._id.toString(), product])
  );

  const sanitizedItems: CartItemDTO[] = [];

  for (const item of combined) {
    const product = productById.get(item.productId);

    if (!product) {
      changed = true;
      warnings.push('Removed an unavailable product from your cart.');
      continue;
    }

    if (!product.isActive) {
      changed = true;
      warnings.push(
        `Removed "${product.name}" because it is no longer available.`
      );
      continue;
    }

    if (product.stock <= 0) {
      changed = true;
      warnings.push(`Removed "${product.name}" because it is out of stock.`);
      continue;
    }

    const clampedQuantity = Math.min(item.quantity, product.stock);
    if (clampedQuantity !== item.quantity) {
      changed = true;
      warnings.push(
        `Adjusted quantity for "${product.name}" to ${clampedQuantity} based on available stock.`
      );
    }

    sanitizedItems.push({
      productId: product._id.toString(),
      name: product.name,
      price: product.price,
      image: product.images?.[0] ?? '',
      variant: item.variant,
      quantity: clampedQuantity,
      stock: product.stock,
    });
  }

  return {
    items: sanitizedItems,
    warnings,
    changed,
  };
}

/**
 * Loads the authenticated user's DB cart, sanitizes against live products,
 * and persists cleanup if any item was dropped or clamped.
 */
export async function getUserCart(userId: string): Promise<ServerCartResult> {
  if (!isValidObjectId(userId)) {
    throw BadRequestError('Invalid user identifier.');
  }

  await connectToDatabase();

  const cart = await Cart.findOne({ user: userId }).lean();
  if (!cart || cart.items.length === 0) {
    return buildServerCartResult([], []);
  }

  const rawItems: RawCartItemInput[] = cart.items.map((item) => ({
    productId: item.product.toString(),
    variant: item.variant ?? '',
    quantity: item.quantity,
  }));

  const sanitized = await hydrateAndSanitizeCartItems(rawItems);

  if (sanitized.changed) {
    await Cart.updateOne(
      { _id: cart._id },
      { $set: { items: toDbCartItems(sanitized.items) } }
    );
  }

  return buildServerCartResult(sanitized.items, sanitized.warnings);
}

/**
 * Replaces the user's cart with validated items hydrated from live product prices and stock.
 */
export async function replaceUserCart(
  userId: string,
  items: CartItemInput[] | unknown
): Promise<ServerCartResult> {
  if (!isValidObjectId(userId)) {
    throw BadRequestError('Invalid user identifier.');
  }

  const parsed = cartSyncSchema.safeParse({ items });
  if (!parsed.success) {
    throw BadRequestError(
      'Invalid cart items.',
      formatZodFieldErrors(parsed.error)
    );
  }

  const sanitized = await hydrateAndSanitizeCartItems(parsed.data.items);

  await connectToDatabase();
  await Cart.findOneAndUpdate(
    { user: userId },
    { $set: { items: toDbCartItems(sanitized.items) } },
    { upsert: true, returnDocument: 'after' }
  );

  return buildServerCartResult(sanitized.items, sanitized.warnings);
}

/**
 * Merges guest cart items into the user's saved DB cart, combining quantities
 * for matching product+variant pairs and capping at live stock.
 */
export async function mergeGuestCart(
  userId: string,
  guestItems: CartItemInput[] | unknown
): Promise<ServerCartResult> {
  if (!isValidObjectId(userId)) {
    throw BadRequestError('Invalid user identifier.');
  }

  const parsed = cartSyncSchema.safeParse({ items: guestItems });
  if (!parsed.success) {
    throw BadRequestError(
      'Invalid cart items.',
      formatZodFieldErrors(parsed.error)
    );
  }

  await connectToDatabase();

  const existingCart = await Cart.findOne({ user: userId }).lean();
  const existingRawItems: RawCartItemInput[] = (existingCart?.items ?? []).map(
    (item) => ({
      productId: item.product.toString(),
      variant: item.variant ?? '',
      quantity: item.quantity,
    })
  );

  const mergedInput: RawCartItemInput[] = [
    ...existingRawItems,
    ...parsed.data.items,
  ];

  const sanitized = await hydrateAndSanitizeCartItems(mergedInput);

  await Cart.findOneAndUpdate(
    { user: userId },
    { $set: { items: toDbCartItems(sanitized.items) } },
    { upsert: true, returnDocument: 'after' }
  );

  return buildServerCartResult(sanitized.items, sanitized.warnings);
}

/**
 * Empties the authenticated user's persisted cart.
 */
export async function clearUserCart(userId: string): Promise<void> {
  if (!isValidObjectId(userId)) {
    throw BadRequestError('Invalid user identifier.');
  }

  await connectToDatabase();
  await Cart.findOneAndUpdate(
    { user: userId },
    { $set: { items: [] } },
    { upsert: true }
  );
}
