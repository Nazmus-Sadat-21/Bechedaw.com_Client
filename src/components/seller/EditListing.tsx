"use client"

import Link from "next/link"
import { ArrowLeft } from "lucide-react"
import { useQuery } from "@tanstack/react-query"

import { DashboardPageHeader } from "@/components/dashboard/DashboardPageHeader"
import { ListingForm } from "@/components/seller/ListingForm"
import { ErrorState } from "@/components/shared/ErrorState"
import { buttonVariants } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { cn } from "@/lib/utils"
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

  if (isPending) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-10 w-40" />
        <Skeleton className="h-[32rem] rounded-[2rem]" />
      </div>
    )
  }
  if (isError || !data) return <ErrorState title="Listing not found" onRetry={() => refetch()} />

  return (
    <>
      <Link
        href="/dashboard/seller/listings"
        className={cn(buttonVariants({ variant: "ghost", size: "sm" }), "-mb-3 w-fit shadow-none")}
      >
        <ArrowLeft aria-hidden="true" /> Back to listings
      </Link>
      <DashboardPageHeader title="Edit listing" description="Changes to a live listing may need admin approval again." />
      <ListingForm listing={data} />
    </>
  )
}
