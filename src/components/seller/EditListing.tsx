"use client"

import { useQuery } from "@tanstack/react-query"

import { ListingForm } from "@/components/seller/ListingForm"
import { ErrorState } from "@/components/shared/ErrorState"
import { Skeleton } from "@/components/ui/skeleton"
import { publicService } from "@/services/public"
import { sellerService } from "@/services/seller"

export function EditListing({ id }: { id: string }) {
  const { data, isPending, isError, refetch } = useQuery({
    queryKey: ["seller", "listing", id],
    queryFn: async () => {
      // Seller's own list covers non-public (pending/rejected) listings too.
      const mine = await sellerService.getListings({ limit: 100 })
      const found = mine.data.find((l) => l._id === id)
      return found ?? (await publicService.getListing(id)).data
    },
  })
  if (isPending) return <Skeleton className="h-96 max-w-3xl rounded-xl" />
  if (isError || !data) return <ErrorState title="Listing not found" onRetry={() => refetch()} />
  return <ListingForm listing={data} />
}
