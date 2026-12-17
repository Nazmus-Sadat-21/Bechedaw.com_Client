"use client"

import Link from "next/link"

import { Button, buttonVariants } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { useRole } from "@/hooks/useRole"
import type { Listing } from "@/types"

export function BuyNowButton({ listing }: { listing: Listing }) {
  const { session, role, isPending, isAuthenticated } = useRole()

  if (isPending) return <Skeleton className="h-12 w-full" />
  if (role === "admin") return null

  if (listing.status === "sold") {
    return (
      <Button size="lg" disabled className="w-full">
        Sold
      </Button>
    )
  }

  if (!isAuthenticated) {
    return (
      <Link
        href={`/login?redirect=${encodeURIComponent(`/listings/${listing._id}`)}`}
        className={buttonVariants({ size: "lg", className: "w-full" })}
      >
        Buy Now
      </Link>
    )
  }

  if (session?.user.id === listing.seller?._id) {
    return (
      <Button size="lg" disabled className="w-full">
        This is your listing
      </Button>
    )
  }

  return (
    <Link href={`/checkout/${listing._id}`} className={buttonVariants({ size: "lg", className: "w-full" })}>
      Buy Now
    </Link>
  )
}
