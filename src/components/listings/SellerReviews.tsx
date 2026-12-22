import { Rating } from "@/components/shared/Rating"
import { EmptyState } from "@/components/shared/EmptyState"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { formatDate } from "@/lib/format"
import type { Listing, Review } from "@/types"

interface SellerReviewsProps {
  reviews: Review[]
  seller?: Listing["seller"]
}

export function SellerReviews({ reviews, seller }: SellerReviewsProps) {
  const count = seller?.reviewCount ?? 0

  return (
    <section
      aria-labelledby="seller-reviews"
      className="mt-4 grid gap-8 rounded-[2rem] border border-bone-300 bg-bone-50 p-6 md:p-10 lg:grid-cols-12"
    >
      <div className="lg:col-span-4">
        <h2 id="seller-reviews" className="text-2xl md:text-3xl">
          Seller reviews
        </h2>
        {count > 0 ? (
          <div className="mt-5">
            <p className="display-wide text-7xl">{(seller?.avgRating ?? 0).toFixed(1)}</p>
            <Rating value={seller?.avgRating ?? 0} size="lg" className="mt-3 [&>span]:hidden" />
            <p className="mt-2 text-graphite-muted">
              From {count} {count === 1 ? "review" : "reviews"} of {seller?.name}
            </p>
          </div>
        ) : null}
      </div>
      <div className="lg:col-span-8">
        {reviews.length === 0 ? (
          <EmptyState title="No reviews yet" description="This seller has not been reviewed." className="min-h-32 py-6" />
        ) : (
          <ul className="flex flex-col">
            {reviews.map((review) => (
              <li
                key={review._id}
                className="flex gap-4 border-t border-dashed border-bone-300 py-5 first:border-t-0 first:pt-0 last:pb-0"
              >
                <Avatar className="size-11">
                  {review.reviewer?.image ? <AvatarImage src={review.reviewer.image} alt="" /> : null}
                  <AvatarFallback className="bg-ignition font-bold text-ink">
                    {(review.reviewer?.name ?? "B").charAt(0).toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
                    <span className="font-semibold">{review.reviewer?.name ?? "Bechedaw buyer"}</span>
                    <span className="text-sm text-graphite-muted">{formatDate(review.createdAt)}</span>
                  </div>
                  <Rating value={review.rating} size="sm" className="mt-1" />
                  <p className="mt-2 break-words">{review.comment}</p>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  )
}
