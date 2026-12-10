import Link from 'next/link';
import { connection } from 'next/server';
import { CheckCircle2, Star } from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { EmptyState } from '@/components/ui/EmptyState';
import { getSessionUser } from '@/lib/auth-helpers';
import { formatDateTime } from '@/lib/date-ranges';
import { isAppError } from '@/lib/errors';
import {
  canUserReviewProduct,
  listProductReviews,
  type ProductReviewsResult,
  type ReviewEligibilityResult,
} from '@/lib/services/review.service';
import type { SerializedReviewUser } from '@/types';
import { ReviewForm } from './ReviewForm';
import { ReviewItemActions } from './ReviewItemActions';

export interface ProductReviewsSectionProps {
  productId: string;
}

function getReviewerName(user: string | SerializedReviewUser): string {
  if (typeof user === 'object' && user !== null && 'name' in user) {
    return user.name || 'Verified customer';
  }
  return 'Verified customer';
}

function getReviewerId(user: string | SerializedReviewUser): string {
  if (typeof user === 'object' && user !== null && 'id' in user) {
    return user.id;
  }
  return typeof user === 'string' ? user : '';
}

function getReviewerInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'VC';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export async function ProductReviewsSection({
  productId,
}: ProductReviewsSectionProps) {
  await connection();
  let data: ProductReviewsResult | null = null;
  let currentUser: Awaited<ReturnType<typeof getSessionUser>> = null;
  let eligibility: ReviewEligibilityResult | null = null;

  try {
    const [reviewsResult, sessionUser] = await Promise.all([
      listProductReviews(productId),
      getSessionUser(),
    ]);
    data = reviewsResult;
    currentUser = sessionUser;

    if (currentUser) {
      eligibility = await canUserReviewProduct(currentUser.id, productId);
    }
  } catch (error) {
    if (isAppError(error) && error.statusCode === 404) {
      return null;
    }
    return (
      <section
        id="reviews"
        className="mt-16 scroll-mt-24 space-y-4 border-t border-[#E6E3DB] pt-12"
      >
        <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#55534C]">
          VERIFIED REVIEWS
        </p>
        <h2 className="text-2xl font-semibold tracking-[-0.02em] text-[#151513]">
          Customer Reviews
        </h2>
        <p className="text-sm text-[#55534C]">
          Reviews are temporarily unavailable.
        </p>
      </section>
    );
  }

  const isVerifiedBuyer = eligibility?.hasDeliveredOrder ?? false;
  const existingReviewId = eligibility?.existingReview?.id ?? null;
  const roundedAverageStars = Math.round(data.averageRating);

  return (
    <section
      id="reviews"
      aria-labelledby="customer-reviews-heading"
      className="mt-16 scroll-mt-24 border-t border-[#E6E3DB] pt-12"
    >
      <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12 lg:gap-12">
        <div className="space-y-5 lg:col-span-4">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#55534C]">
              VERIFIED REVIEWS
            </p>
            <h2
              id="customer-reviews-heading"
              className="mt-1.5 text-2xl font-semibold tracking-[-0.02em] text-[#151513]"
            >
              Customer Reviews
            </h2>
          </div>

          <div className="rounded-lg border border-[#E6E3DB] bg-white p-5">
            {data.numReviews > 0 ? (
              <div className="space-y-2.5">
                <div className="flex items-baseline gap-2">
                  <span className="text-4xl font-semibold tracking-tight text-[#151513] tabular-nums">
                    {data.averageRating.toFixed(1)}
                  </span>
                  <span className="text-sm font-medium text-[#55534C]">
                    out of 5
                  </span>
                </div>

                <div
                  role="img"
                  aria-label={`${data.averageRating.toFixed(1)} out of 5 stars`}
                  className="flex items-center gap-1"
                >
                  {Array.from({ length: 5 }, (_, index) => (
                    <Star
                      key={index}
                      className={
                        index < roundedAverageStars
                          ? 'h-4 w-4 fill-[#9A5B0C] text-[#9A5B0C]'
                          : 'h-4 w-4 text-[#CFCBC0]'
                      }
                      aria-hidden="true"
                    />
                  ))}
                </div>

                <p className="text-xs text-[#55534C] tabular-nums">
                  Based on {data.numReviews} verified{' '}
                  {data.numReviews === 1 ? 'review' : 'reviews'}
                </p>
              </div>
            ) : (
              <div>
                <p className="text-base font-semibold text-[#151513]">
                  No reviews yet
                </p>
                <p className="mt-1 text-xs leading-5 text-[#55534C]">
                  Ratings appear here once a verified buyer shares feedback after
                  delivery.
                </p>
              </div>
            )}
          </div>

          {!currentUser ? (
            <div className="rounded-lg border border-[#E6E3DB] bg-[#F3F1EC] p-4 text-xs leading-5 text-[#55534C]">
              <Link
                href={`/login?callbackUrl=${encodeURIComponent(`/products/${productId}`)}`}
                className="font-semibold text-[#1B4332] underline underline-offset-4 hover:text-[#133124]"
              >
                Sign in
              </Link>{' '}
              to write a review if you have purchased and received this item.
            </div>
          ) : existingReviewId ? (
            <div className="rounded-lg border border-[#C4DDD0] bg-[#EAF3EE] p-4 text-xs leading-5 text-[#1B4332]">
              You have already reviewed this product. Use Edit or Delete on your
              review to make changes.
            </div>
          ) : !isVerifiedBuyer ? (
            <div className="rounded-lg border border-[#E6E3DB] bg-[#F3F1EC] p-4 text-xs leading-5 text-[#55534C]">
              Only verified buyers with a delivered order for this product can
              submit a review.
            </div>
          ) : (
            <ReviewForm productId={productId} mode="create" />
          )}
        </div>

        <div className="lg:col-span-8">
          {data.reviews.length === 0 ? (
            <EmptyState
              title="No reviews yet"
              description="Only verified customers who have received this product can leave a review."
              className="border-[#E6E3DB] bg-white"
            />
          ) : (
            <ul className="divide-y divide-[#E6E3DB] border-t border-[#E6E3DB] lg:border-t-0">
              {data.reviews.map((review) => {
                const reviewerName = getReviewerName(review.user);
                const reviewerInitials = getReviewerInitials(reviewerName);
                const formattedDate = formatDateTime(review.createdAt);
                const isOwner =
                  currentUser !== null &&
                  getReviewerId(review.user) === currentUser.id;

                const commentBlock = (
                  <p className="mt-3 whitespace-pre-line text-[15px] leading-[1.6] text-[#45433D]">
                    {review.comment}
                  </p>
                );

                return (
                  <li key={review.id} className="py-6 first:pt-0 last:pb-0">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="flex items-start gap-3">
                        <span
                          aria-hidden="true"
                          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-[#E6E3DB] bg-[#F3F1EC] text-xs font-semibold text-[#151513]"
                        >
                          {reviewerInitials}
                        </span>

                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-sm font-semibold text-[#151513]">
                              {reviewerName}
                            </span>
                            <Badge variant="accent" size="sm" className="gap-1">
                              <CheckCircle2
                                className="h-3 w-3 shrink-0"
                                aria-hidden="true"
                              />
                              <span>Verified Purchase</span>
                            </Badge>
                          </div>

                          <div
                            role="img"
                            className="mt-1.5 flex items-center gap-0.5"
                            aria-label={`${review.rating} out of 5`}
                          >
                            {Array.from({ length: 5 }, (_, index) => (
                              <Star
                                key={index}
                                className={
                                  index < review.rating
                                    ? 'h-3.5 w-3.5 fill-[#9A5B0C] text-[#9A5B0C]'
                                    : 'h-3.5 w-3.5 text-[#CFCBC0]'
                                }
                                aria-hidden="true"
                              />
                            ))}
                            <span className="sr-only">
                              {review.rating} out of 5
                            </span>
                          </div>
                        </div>
                      </div>

                      {formattedDate ? (
                        <time
                          dateTime={review.createdAt}
                          className="text-xs text-[#55534C] tabular-nums"
                        >
                          {formattedDate}
                        </time>
                      ) : null}
                    </div>

                    {isOwner ? (
                      <ReviewItemActions
                        reviewId={review.id}
                        productId={productId}
                        initialRating={review.rating}
                        initialComment={review.comment}
                      >
                        {commentBlock}
                      </ReviewItemActions>
                    ) : (
                      commentBlock
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>
    </section>
  );
}
