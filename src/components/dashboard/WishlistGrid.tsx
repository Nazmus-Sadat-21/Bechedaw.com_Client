"use client"

import Link from "next/link"
import { useQuery } from "@tanstack/react-query"
import { Heart } from "lucide-react"

import { ListingCard } from "@/components/listings/ListingCard"
import { ListingCardSkeleton } from "@/components/listings/ListingCardSkeleton"
import { EmptyState } from "@/components/shared/EmptyState"
import { ErrorState } from "@/components/shared/ErrorState"
import { buttonVariants } from "@/components/ui/button"
import { wishlistService } from "@/services/wishlist"

export function WishlistGrid() {
  const { data, isPending, isError, refetch } = useQuery({
    queryKey: ["wishlist"],
    queryFn: async () => (await wishlistService.list()).data,
  })
  const grid = "grid gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4"
  if (isPending) return <div className={grid}>{[0, 1, 2].map((i) => <ListingCardSkeleton key={i} />)}</div>
  if (isError) return <ErrorState onRetry={() => refetch()} />
  if (data.length === 0)
    return <EmptyState icon={<Heart className="size-7" aria-hidden="true" />} title="Your wishlist is empty" description="Tap the heart on a listing to save it." action={<Link href="/listings" className={buttonVariants()}>Browse listings</Link>} />
  return (
    <div className={grid}>
      {data.map((listing) => <ListingCard key={listing._id} listing={listing} />)}
    </div>
  )
}
