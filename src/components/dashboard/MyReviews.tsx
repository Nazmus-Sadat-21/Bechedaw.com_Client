"use client"

import { useQuery } from "@tanstack/react-query"
import { Star } from "lucide-react"

import { ReviewCard } from "@/components/dashboard/ReviewCard"
import { EmptyState } from "@/components/shared/EmptyState"
import { ErrorState } from "@/components/shared/ErrorState"
import { Skeleton } from "@/components/ui/skeleton"
import { reviewService } from "@/services/reviews"

export function MyReviews() {
  const { data, isPending, isError, refetch } = useQuery({
    queryKey: ["reviews", "mine"],
    queryFn: async () => (await reviewService.listMine()).data,
  })
  if (isPending) return <div className="grid gap-4 md:grid-cols-2 2xl:grid-cols-3">{[0, 1, 2, 3].map((i) => <Skeleton key={i} className="h-52 rounded-3xl" />)}</div>
  if (isError) return <ErrorState onRetry={() => refetch()} />
  if (data.length === 0) return <EmptyState icon={<Star className="size-7" aria-hidden="true" />} title="No reviews yet" description="Review a seller after your order is delivered." />
  return (
    <ul className="grid gap-4 md:grid-cols-2 2xl:grid-cols-3">
      {data.map((review) => <ReviewCard key={review._id} review={review} />)}
    </ul>
  )
}
