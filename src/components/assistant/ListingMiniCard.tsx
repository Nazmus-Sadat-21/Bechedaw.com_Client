import Image from "next/image"
import Link from "next/link"
import { MapPin } from "lucide-react"

import { ConditionBadge } from "@/components/shared/ConditionBadge"
import { PriceTag } from "@/components/shared/PriceTag"
import type { Listing } from "@/types"

export function ListingMiniCard({ listing }: { listing: Listing }) {
  const image = listing.images?.[0]

  return (
    <Link
      href={`/listings/${listing._id}`}
      className="flex gap-3 border border-bone-200 bg-bone p-2 transition-colors hover:border-graphite"
    >
      <div className="relative size-16 shrink-0 bg-bone-200">
        {image ? (
          <Image src={image} alt={listing.title} fill sizes="64px" className="object-cover" />
        ) : null}
      </div>
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <p className="line-clamp-1 text-sm font-bold">{listing.title}</p>
        <div className="flex items-center justify-between gap-2">
          <PriceTag value={listing.price} size="sm" />
          <ConditionBadge condition={listing.condition} />
        </div>
        <p className="flex items-center gap-1 text-xs text-graphite-muted">
          <MapPin className="size-3" aria-hidden="true" />
          <span className="truncate">{listing.location}</span>
        </p>
      </div>
    </Link>
  )
}
