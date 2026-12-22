"use client"

import Link from "next/link"

import { Button, buttonVariants } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { useRole } from "@/hooks/useRole"
import { cn } from "@/lib/utils"
import type { Listing } from "@/types"

const buyClass = cn(buttonVariants({ size: "lg" }), "h-14 w-full rounded-full text-lg")

export function BuyNowButton({ listing }: { listing: Listing }) {
  const { session, role, isPending, isAuthenticated } = useRole()

  if (isPending) return <Skeleton className="h-14 w-full rounded-full" />
  if (role === "admin") return null

  if (listing.status === "sold") {
    return (
      <Button size="lg" disabled className={buyClass}>
        Sold
      </Button>
    )
  }

  if (!isAuthenticated) {
    return (
      <Link
        href={`/login?redirect=${encodeURIComponent(`/listings/${listing._id}`)}`}
        className={buyClass}
      >
        Buy now
      </Link>
    )
  }

  if (session?.user.id === listing.seller?._id) {
    return (
      <Button size="lg" disabled className={buyClass}>
        This is your listing
      </Button>
    )
  }

  return (
    <Link href={`/checkout/${listing._id}`} className={buyClass}>
      Buy now
    </Link>
  )
}
