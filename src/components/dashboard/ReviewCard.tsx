import Image from "next/image"

import { Rating } from "@/components/shared/Rating"
import { formatDate } from "@/lib/format"
import type { Review } from "@/types"

/** A review the buyer wrote, with the item it belongs to. */
export function ReviewCard({ review }: { review: Review }) {
  const image = review.listing?.images?.[0]
  return (
    <li className="flex flex-col gap-4 rounded-3xl border border-bone-300 bg-bone-50 p-5 shadow-brand md:p-6">
      <Rating value={review.rating} />
      <p className="font-display text-lg leading-snug font-bold break-words">&ldquo;{review.comment}&rdquo;</p>
      <div className="mt-auto flex items-center gap-3 border-t border-dashed border-bone-300 pt-4">
        {image ? (
          <span className="relative size-11 shrink-0 overflow-hidden rounded-xl bg-bone-200">
            <Image src={image} alt="" fill sizes="44px" className="object-cover" />
          </span>
        ) : null}
        <div className="min-w-0">
          <p className="truncate font-semibold">{review.listing?.title ?? "Removed listing"}</p>
          <p className="text-sm text-graphite-muted">{formatDate(review.createdAt)}</p>
        </div>
      </div>
    </li>
  )
}
