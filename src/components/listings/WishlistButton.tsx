"use client"

import { Heart } from "lucide-react"

import { useWishlist } from "@/hooks/useWishlist"
import { cn } from "@/lib/utils"

interface WishlistButtonProps {
  listingId: string
  className?: string
  showLabel?: boolean
}

export function WishlistButton({ listingId, className, showLabel }: WishlistButtonProps) {
  const { enabled, isWished, toggle } = useWishlist()
  if (!enabled) return null

  const wished = isWished(listingId)
  const label = wished ? "Remove from wishlist" : "Add to wishlist"

  return (
    <button
      type="button"
      onClick={() => toggle(listingId)}
      aria-label={label}
      aria-pressed={wished}
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-full bg-bone-50 text-graphite shadow-brand transition-colors hover:bg-ignition-100 focus-visible:ring-2 focus-visible:ring-ignition focus-visible:outline-none",
        showLabel ? "h-12 rounded-lg px-4 text-sm font-semibold" : "size-9",
        className
      )}
    >
      <Heart className={cn("size-4", wished && "fill-ignition text-ignition")} aria-hidden="true" />
      {showLabel ? (wished ? "Wishlisted" : "Add to wishlist") : null}
    </button>
  )
}
