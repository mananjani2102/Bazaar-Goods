import mongoose, { type QueryFilter, type Types } from 'mongoose';
import {
  BadRequestError,
  ConflictError,
  ForbiddenError,
  NotFoundError,
  isValidObjectId,
} from '@/lib/errors';
import { connectToDatabase } from '@/lib/mongodb';
import { formatZodFieldErrors } from '@/lib/validations/auth';
import { reviewInputSchema, type ReviewInput } from '@/lib/validations/review';
import { Order, Product, Review, type IProduct } from '@/models';
import type { SerializedReview, SerializedReviewUser } from '@/types';

export interface ReviewLeanRecord {
  _id: Types.ObjectId | string;
  product: Types.ObjectId | string;
  user: unknown;
  rating: number;
  comment: string;
  createdAt: Date | string;
  updatedAt: Date | string;
}

export interface ProductReviewsResult {
  reviews: SerializedReview[];
  averageRating: number;
  numReviews: number;
}

export interface ReviewEligibilityResult {
  canReview: boolean;
  hasDeliveredOrder: boolean;
  hasExistingReview: boolean;
  existingReview: SerializedReview | null;
}

export interface RecalculatedRatingResult {
  rating: number;
  numReviews: number;
}

export interface DeleteReviewResult {
  deleted: true;
  productId: string;
}

function toIsoString(value: Date | string): string {
  return value instanceof Date ? value.toISOString() : String(value);
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function isDuplicateKeyError(error: unknown): boolean {
  if (!error || typeof error !== 'object') {
    return false;
  }
  return 'code' in error && (error as { code?: unknown }).code === 11000;
}

function serializeReviewUser(rawUser: unknown): string | SerializedReviewUser {
  if (isRecord(rawUser) && '_id' in rawUser && typeof rawUser.name === 'string') {
    return {
      id: String(rawUser._id),
      name: rawUser.name,
      ...(typeof rawUser.image === 'string' && rawUser.image
        ? { image: rawUser.image }
        : {}),
    };
  }

  if (typeof rawUser === 'string') {
    return rawUser;
  }

  return rawUser ? String(rawUser) : '';
}

/**
 * Converts a lean Mongoose review document into a plain JSON-safe DTO.
 */
export function serializeReview(doc: ReviewLeanRecord): SerializedReview {
  return {
    id: String(doc._id),
    product: String(doc.product),
    user: serializeReviewUser(doc.user),
    rating: doc.rating,
    comment: doc.comment,
    createdAt: toIsoString(doc.createdAt),
    updatedAt: toIsoString(doc.updatedAt),
  };
}

/**
 * Lists reviews for a product sorted newest first alongside its rating summary.
 */
export async function listProductReviews(
  productId: string,
  options?: { includeInactive?: boolean }
): Promise<ProductReviewsResult> {
  if (!isValidObjectId(productId)) {
    throw NotFoundError('Product not found.');
  }

  await connectToDatabase();

  const productFilter: QueryFilter<IProduct> = options?.includeInactive
    ? { _id: productId }
    : { _id: productId, isActive: true };

  const [product, reviews] = await Promise.all([
    Product.findOne(productFilter).select('rating numReviews').lean(),
    Review.find({ product: productId })
      .populate('user', 'name image')
      .sort({ createdAt: -1, _id: -1 })
      .lean(),
  ]);

  if (!product) {
    throw NotFoundError('Product not found.');
  }

  return {
    reviews: reviews.map(serializeReview),
    averageRating: typeof product.rating === 'number' ? product.rating : 0,
    numReviews: typeof product.numReviews === 'number' ? product.numReviews : 0,
  };
}

/**
 * Checks whether a user has a DELIVERED order containing the product and whether they already reviewed it.
 */
export async function canUserReviewProduct(
  userId: string,
  productId: string
): Promise<ReviewEligibilityResult> {
  if (!isValidObjectId(productId)) {
    throw NotFoundError('Product not found.');
  }

  if (!isValidObjectId(userId)) {
    throw BadRequestError('Invalid user identifier.');
  }

  await connectToDatabase();

  const [deliveredOrder, existingReview] = await Promise.all([
    Order.exists({
      user: userId,
      status: 'DELIVERED',
      'items.product': productId,
    }),
    Review.findOne({ user: userId, product: productId })
      .populate('user', 'name image')
      .lean(),
  ]);

  const hasDeliveredOrder = Boolean(deliveredOrder);
  const hasExistingReview = Boolean(existingReview);

  return {
    canReview: hasDeliveredOrder && !hasExistingReview,
    hasDeliveredOrder,
    hasExistingReview,
    existingReview: existingReview ? serializeReview(existingReview) : null,
  };
}

/**
 * Recalculates and stores a product's average rating and total review count via MongoDB aggregation.
 */
export async function recalculateProductRating(
  productId: string
): Promise<RecalculatedRatingResult> {
  if (!isValidObjectId(productId)) {
    throw NotFoundError('Product not found.');
  }

  await connectToDatabase();

  const productObjectId = new mongoose.Types.ObjectId(productId);
  const [aggregated] = await Review.aggregate<{
    averageRating: number;
    numReviews: number;
  }>([
    { $match: { product: productObjectId } },
    {
      $group: {
        _id: '$product',
        averageRating: { $avg: '$rating' },
        numReviews: { $sum: 1 },
      },
    },
  ]);

  const numReviews = aggregated?.numReviews ?? 0;
  const rating =
    numReviews > 0 && typeof aggregated?.averageRating === 'number'
      ? Math.round(aggregated.averageRating * 10) / 10
      : 0;

  await Product.updateOne(
    { _id: productObjectId },
    { $set: { rating, numReviews } }
  );

  return { rating, numReviews };
}

/**
 * Creates a verified-buyer review for a product and updates the product's rating aggregate.
 */
export async function createReview(
  userId: string,
  productId: string,
  input: ReviewInput | unknown
): Promise<SerializedReview> {
  if (!isValidObjectId(productId)) {
    throw NotFoundError('Product not found.');
  }

  if (!isValidObjectId(userId)) {
    throw BadRequestError('Invalid user identifier.');
  }

  const parsed = reviewInputSchema.safeParse(input);
  if (!parsed.success) {
    throw BadRequestError(
      'Please fix the highlighted review fields.',
      formatZodFieldErrors(parsed.error)
    );
  }

  await connectToDatabase();

  const product = await Product.findOne({ _id: productId, isActive: true })
    .select('_id')
    .lean();

  if (!product) {
    throw NotFoundError('Product not found.');
  }

  const [hasDeliveredOrder, existingReview] = await Promise.all([
    Order.exists({
      user: userId,
      status: 'DELIVERED',
      'items.product': productId,
    }),
    Review.exists({
      product: productId,
      user: userId,
    }),
  ]);

  if (!hasDeliveredOrder) {
    throw ForbiddenError(
      'Only customers with a delivered order for this product can write a review.'
    );
  }

  if (existingReview) {
    throw ConflictError('You have already reviewed this product.');
  }

  let createdId: Types.ObjectId;
  try {
    const created = await Review.create({
      product: productId,
      user: userId,
      rating: parsed.data.rating,
      comment: parsed.data.comment,
    });
    createdId = created._id;
  } catch (error) {
    if (isDuplicateKeyError(error)) {
      throw ConflictError('You have already reviewed this product.');
    }
    throw error;
  }

  await recalculateProductRating(productId);

  const populated = await Review.findById(createdId)
    .populate('user', 'name image')
    .lean();

  if (!populated) {
    throw NotFoundError('Review not found.');
  }

  return serializeReview(populated);
}

/**
 * Updates the current user's own review and recalculates the product rating.
 */
export async function updateReview(
  userId: string,
  reviewId: string,
  input: ReviewInput | unknown
): Promise<SerializedReview> {
  if (!isValidObjectId(reviewId)) {
    throw NotFoundError('Review not found.');
  }

  if (!isValidObjectId(userId)) {
    throw BadRequestError('Invalid user identifier.');
  }

  const parsed = reviewInputSchema.safeParse(input);
  if (!parsed.success) {
    throw BadRequestError(
      'Please fix the highlighted review fields.',
      formatZodFieldErrors(parsed.error)
    );
  }

  await connectToDatabase();

  const review = await Review.findById(reviewId);
  if (!review) {
    throw NotFoundError('Review not found.');
  }

  if (review.user.toString() !== userId) {
    throw ForbiddenError('You can only edit your own review.');
  }

  review.rating = parsed.data.rating;
  review.comment = parsed.data.comment;
  await review.save();

  await recalculateProductRating(review.product.toString());

  const populated = await Review.findById(review._id)
    .populate('user', 'name image')
    .lean();

  if (!populated) {
    throw NotFoundError('Review not found.');
  }

  return serializeReview(populated);
}

/**
 * Deletes the current user's own review and recalculates the product rating.
 */
export async function deleteReview(
  userId: string,
  reviewId: string
): Promise<DeleteReviewResult> {
  if (!isValidObjectId(reviewId)) {
    throw NotFoundError('Review not found.');
  }

  if (!isValidObjectId(userId)) {
    throw BadRequestError('Invalid user identifier.');
  }

  await connectToDatabase();

  const review = await Review.findById(reviewId)
    .select('_id user product')
    .lean();

  if (!review) {
    throw NotFoundError('Review not found.');
  }

  if (review.user.toString() !== userId) {
    throw ForbiddenError('You can only delete your own review.');
  }

  const productId = review.product.toString();
  await Review.deleteOne({ _id: review._id });
  await recalculateProductRating(productId);

  return { deleted: true, productId };
}
