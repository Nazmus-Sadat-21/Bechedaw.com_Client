import { Rating } from "@/components/shared/Rating"
import { EmptyState } from "@/components/shared/EmptyState"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { formatDate } from "@/lib/format"
import type { Review } from "@/types"

export function SellerReviews({ reviews }: { reviews: Review[] }) {
  return (
    <section aria-labelledby="seller-reviews" className="flex flex-col gap-4">
      <h2 id="seller-reviews" className="text-xl">
        Seller reviews
      </h2>
      {reviews.length === 0 ? (
        <EmptyState title="No reviews yet" description="This seller has not been reviewed." className="min-h-32 py-6" />
      ) : (
        <ul className="grid gap-3 md:grid-cols-2">
          {reviews.map((review) => (
            <li key={review._id} className="flex flex-col gap-2 rounded-xl border border-bone-300 bg-bone-50 p-4">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Avatar className="size-8">
                    {review.reviewer?.image ? <AvatarImage src={review.reviewer.image} alt="" /> : null}
                    <AvatarFallback className="bg-ignition text-xs text-ink">
                      {(review.reviewer?.name ?? "B").charAt(0).toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  <span className="text-sm font-semibold">{review.reviewer?.name ?? "Bechedaw buyer"}</span>
                </div>
                <Rating value={review.rating} size="sm" />
              </div>
              <p className="text-sm text-graphite-muted">{review.comment}</p>
              <p className="font-mono text-xs text-graphite-muted">{formatDate(review.createdAt)}</p>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
