"use client"

import { useQuery } from "@tanstack/react-query"

import { EmptyState } from "@/components/shared/EmptyState"
import { ErrorState } from "@/components/shared/ErrorState"
import { Rating } from "@/components/shared/Rating"
import { Skeleton } from "@/components/ui/skeleton"
import { formatDate } from "@/lib/format"
import { reviewService } from "@/services/reviews"

export function MyReviews() {
  const { data, isPending, isError, refetch } = useQuery({
    queryKey: ["reviews", "mine"],
    queryFn: async () => (await reviewService.listMine()).data,
  })
  if (isPending) return <div className="grid gap-3 md:grid-cols-2">{[0, 1, 2, 3].map((i) => <Skeleton key={i} className="h-28 rounded-xl" />)}</div>
  if (isError) return <ErrorState onRetry={() => refetch()} />
  if (data.length === 0) return <EmptyState title="No reviews yet" description="Review a seller after your order is delivered." />
  return (
    <ul className="grid gap-3 md:grid-cols-2">
      {data.map((review) => (
        <li key={review._id} className="rounded-xl border border-bone-300 bg-bone-50 p-4">
          <div className="flex items-center justify-between gap-2">
            <Rating value={review.rating} size="sm" />
            <span className="font-mono text-xs text-graphite-muted">{formatDate(review.createdAt)}</span>
          </div>
          <p className="mt-2 text-sm">{review.comment}</p>
          {review.listing ? <p className="mt-2 text-xs font-semibold">{review.listing.title}</p> : null}
        </li>
      ))}
    </ul>
  )
}
