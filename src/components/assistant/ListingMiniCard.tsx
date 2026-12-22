import Image from "next/image"
import Link from "next/link"
import { MapPin } from "lucide-react"

import { ConditionBadge } from "@/components/shared/ConditionBadge"
import { PriceTag } from "@/components/shared/PriceTag"
import type { Condition } from "@/types"

export interface AssistantListing {
  id: string
  title: string
  price: number
  condition: Condition
  location: string
  category?: string | null
  image?: string | null
}

export function ListingMiniCard({ listing }: { listing: AssistantListing }) {
  const image = listing.image

  return (
    <Link
      href={`/listings/${listing.id}`}
      className="flex gap-3 rounded-2xl border border-bone-300 bg-bone-50 p-2 transition-colors hover:border-graphite"
    >
      <div className="relative size-18 shrink-0 overflow-hidden rounded-xl bg-bone-200">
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
