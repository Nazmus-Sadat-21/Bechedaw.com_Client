import Image from "next/image"
import Link from "next/link"
import { MapPin } from "lucide-react"

import { WishlistButton } from "@/components/listings/WishlistButton"
import { ConditionBadge } from "@/components/shared/ConditionBadge"
import { PriceTag } from "@/components/shared/PriceTag"
import { buttonVariants } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import type { Listing } from "@/types"

export function ListingCard({ listing, eager = false }: { listing: Listing; eager?: boolean }) {
  const image = listing.images?.[0]

  return (
    <Card className="h-full overflow-hidden">
      <div className="relative aspect-[4/3] w-full bg-bone-200">
        {image ? (
          <Image
            src={image}
            alt={listing.title}
            fill
            loading={eager ? "eager" : "lazy"}
            sizes="(min-width: 1280px) 25vw, (min-width: 768px) 33vw, 50vw"
            className="object-cover"
          />
        ) : null}
        <div className="absolute top-2 left-2">
          <ConditionBadge condition={listing.condition} className="bg-bone-50" />
        </div>
        <div className="absolute top-2 right-2">
          <WishlistButton listingId={listing._id} />
        </div>
      </div>
      <CardContent className="flex flex-1 flex-col gap-2 p-4">
        {listing.category ? (
          <p className="mono-label text-graphite-muted">{listing.category.name}</p>
        ) : null}
        <h3 className="line-clamp-1 text-base font-bold">{listing.title}</h3>
        <p className="line-clamp-2 min-h-10 text-sm text-graphite-muted">{listing.description}</p>
        <p className="flex items-center gap-1 text-xs text-graphite-muted">
          <MapPin className="size-3.5" aria-hidden="true" />
          <span className="truncate">{listing.location}</span>
        </p>
        <div className="mt-auto flex items-center justify-between gap-2 pt-2">
          <PriceTag value={listing.price} />
          <Link
            href={`/listings/${listing._id}`}
            className={buttonVariants({ size: "sm", variant: "outline" })}
          >
            View Details
          </Link>
        </div>
      </CardContent>
    </Card>
  )
}
