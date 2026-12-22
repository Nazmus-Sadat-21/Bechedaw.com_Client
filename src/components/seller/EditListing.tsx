"use client"

import * as React from "react"
import Link from "next/link"
import { ArrowLeft } from "lucide-react"
import { useQuery } from "@tanstack/react-query"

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
      <div className="mx-auto w-full max-w-3xl space-y-4">
        <Skeleton className="h-10 w-40" />
        <Skeleton className="h-[32rem] rounded-xl" />
      </div>
    )
  }
  if (isError || !data) return <ErrorState title="Listing not found" onRetry={() => refetch()} />

  return (
    <div className="mx-auto w-full max-w-3xl">
      <Link href="/dashboard/seller/listings" className={cn(buttonVariants({ variant: "ghost", size: "sm" }), "mb-4 w-fit")}>
        <ArrowLeft aria-hidden="true" /> Back to listings
      </Link>
      <div className="rounded-xl border border-bone-300 bg-bone-50 p-4 shadow-sm md:p-6">
        <div className="mb-5 border-b border-bone-300 pb-4">
          <p className="mono-label text-graphite-muted">Seller / listing</p>
          <h2 className="mt-2 font-display text-2xl font-black tracking-[-0.02em] text-graphite">Edit listing</h2>
          <p className="mt-1 text-sm text-graphite-muted">Update details, photos, and pricing. Changes to a live listing may need admin approval.</p>
        </div>
        <ListingForm listing={data} />
      </div>
    </div>
  )
}
