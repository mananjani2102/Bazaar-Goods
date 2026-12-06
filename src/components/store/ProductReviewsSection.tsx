import Link from 'next/link';
import { connection } from 'next/server';
import { Star } from 'lucide-react';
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
      <section className="space-y-4 border-t border-border pt-10">
        <h2 className="text-xl font-semibold tracking-tight text-foreground">
          Customer Reviews
        </h2>
        <p className="text-sm text-secondary">
          Reviews are temporarily unavailable.
        </p>
      </section>
    );
  }

  const isVerifiedBuyer = eligibility?.hasDeliveredOrder ?? false;
  const existingReviewId = eligibility?.existingReview?.id ?? null;

  return (
    <section
      aria-labelledby="customer-reviews-heading"
      className="space-y-6 border-t border-border pt-10"
    >
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <h2
          id="customer-reviews-heading"
          className="text-xl font-semibold tracking-tight text-foreground"
        >
          Customer Reviews
        </h2>

        {data.numReviews > 0 ? (
          <div className="flex items-center gap-2 text-sm">
            <Star
              className="h-4 w-4 fill-current text-accent"
              aria-hidden="true"
            />
            <span className="font-semibold text-foreground">
              {data.averageRating.toFixed(1)} out of 5
            </span>
            <span className="text-secondary">
              ({data.numReviews}{' '}
              {data.numReviews === 1 ? 'review' : 'reviews'})
            </span>
          </div>
        ) : (
          <p className="text-sm text-secondary">No reviews yet</p>
        )}
      </div>

      {!currentUser ? (
        <div className="rounded-lg border border-border bg-surface p-4 text-sm text-secondary">
          <Link
            href={`/login?callbackUrl=${encodeURIComponent(`/products/${productId}`)}`}
            className="font-medium text-accent underline underline-offset-4 hover:text-accent-hover"
          >
            Sign in
          </Link>{' '}
          to write a review if you have purchased this item.
        </div>
      ) : existingReviewId ? (
        <div className="rounded-lg border border-border bg-surface p-4 text-sm text-secondary">
          You have already reviewed this product. You can edit or delete your
          review below.
        </div>
      ) : !isVerifiedBuyer ? (
        <div className="rounded-lg border border-border bg-surface p-4 text-sm text-secondary">
          Only verified buyers with a delivered order for this product can
          submit a review.
        </div>
      ) : (
        <ReviewForm productId={productId} mode="create" />
      )}

      {data.reviews.length === 0 ? (
        <EmptyState
          title="No reviews yet"
          description="Only verified customers who have received this product can leave a review."
        />
      ) : (
        <ul className="space-y-4">
          {data.reviews.map((review) => {
            const formattedDate = formatDateTime(review.createdAt);
            const isOwner =
              currentUser !== null &&
              getReviewerId(review.user) === currentUser.id;

            const commentBlock = (
              <p className="mt-2 whitespace-pre-line text-sm leading-6 text-foreground">
                {review.comment}
              </p>
            );

            return (
              <li
                key={review.id}
                className="rounded-lg border border-border bg-background p-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-semibold text-foreground">
                      {getReviewerName(review.user)}
                    </span>
                    <Badge variant="accent" size="sm">
                      Verified Purchase
                    </Badge>
                    <div
                      role="img"
                      className="flex items-center gap-0.5 text-accent"
                      aria-label={`${review.rating} out of 5`}
                    >
                      {Array.from({ length: 5 }, (_, index) => (
                        <Star
                          key={index}
                          className={
                            index < review.rating
                              ? 'h-3.5 w-3.5 fill-current'
                              : 'h-3.5 w-3.5 text-border-strong'
                          }
                          aria-hidden="true"
                        />
                      ))}
                      <span className="sr-only">{review.rating} out of 5</span>
                    </div>
                  </div>

                  {formattedDate ? (
                    <time
                      dateTime={review.createdAt}
                      className="text-xs text-secondary"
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
    </section>
  );
}
